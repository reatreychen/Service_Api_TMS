import {ConflictException, Injectable, NotFoundException, UnauthorizedException, OnModuleInit} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { Role } from '../roles/entities/role.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import {ApiResponse} from "../../comon/interfaces/api-response.interface";
import * as bcrypt from 'bcrypt';
import {ResponseHelper} from "../../comon/helpers/response.helper";
import {ChangePasswordDto} from "./dto/change-password.dto";
const MAX_FAILED_ATTEMPTS = 5;

@Injectable()
export class UserService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
  ) {}

  async onModuleInit() {
    // Seed default demo users if table is empty
    const count = await this.userRepo.count();
    if (count === 0) {
      const passwordHash = await bcrypt.hash('TempPass123', 10);
      const defaultUsers = [
        {
          fullName: 'Alex Morgan',
          email: 'alex.morgan@company.com',
          passwordHash,
          jobTitle: 'Senior Support Specialist',
          isActive: true,
        },
        {
          fullName: 'Sarah Chen',
          email: 'sarah.chen@company.com',
          passwordHash,
          jobTitle: 'Tier 2 Engineer',
          isActive: true,
        },
        {
          fullName: 'David Kim',
          email: 'david.kim@company.com',
          passwordHash,
          jobTitle: 'Junior Agent',
          isActive: true,
        },
      ];
      const entities = this.userRepo.create(defaultUsers);
      await this.userRepo.save(entities);
    }

    // Migrate existing users: assign default 'User' role to anyone with null roleId
    const defaultRole = await this.roleRepo.findOne({ where: { name: 'User' } });
    if (defaultRole) {
      await this.userRepo.update({ roleId: IsNull() }, { roleId: defaultRole.id });
    }
  }

  private sanitize(user: User): Omit<User, 'passwordHash'> {
    const { passwordHash, ...safe } = user;
    return safe;
  }

  async create(dto: CreateUserDto) :Promise<ApiResponse<Omit<User, 'passwordHash'>>> {
    const existing = await this.userRepo.findOne({
      where : {email : dto.email}
    });

    if (existing) {
      throw new ConflictException(`User with email ${dto.email} already exists`);
    }

    const {password, ...rest} = dto;
    const passwordHash = await bcrypt.hash(password, 10);
    const user = this.userRepo.create({...rest, passwordHash});
    const saved = await this.userRepo.save(user);
    const created = await this.userRepo.findOne({
      where: { id: saved.id },
      relations: ['role', 'department'],
    });
    return ResponseHelper.success('User created successfully', this.sanitize(created ?? saved));
  }

  async findAll(): Promise<ApiResponse<Omit<User, 'passwordHash'>[]>> {
    const users = await this.userRepo.find({
      relations: ['role', 'department'],
      order: { createdAt: 'DESC' },
    });
    const safeUsers = users.map((u) => this.sanitize(u));
    return ResponseHelper.success('Users retrieved successfully', safeUsers);
  }

  async findOne(id: string): Promise<ApiResponse<Omit<User, 'passwordHash'>>> {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['role', 'department'],
    });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return ResponseHelper.success('User fetched successfully', this.sanitize(user));
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { email } });
  }

  async update(
      id: string,
      dto: UpdateUserDto,
  ): Promise<ApiResponse<Omit<User, 'passwordHash'>>> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    Object.assign(user, dto);

    // If admin explicitly activates account or unlocks account, reset lock and attempt counter
    if (dto.isActive === true || dto.accountLocked === false) {
      user.accountLocked = false;
      user.failedLoginAttempts = 0;
    }

    const saved = await this.userRepo.save(user);
    const updated = await this.userRepo.findOne({
      where: { id: saved.id },
      relations: ['role', 'department'],
    });

    return ResponseHelper.success('User updated successfully', this.sanitize(updated ?? saved));
  }

  async remove(id: string): Promise<ApiResponse<null>> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    await this.userRepo.remove(user);
    return ResponseHelper.success('User deleted successfully', null);
  }

  async changePassword(
      id: string,
      dto: ChangePasswordDto,
  ): Promise<ApiResponse<null>> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    const matches = await bcrypt.compare(dto.currentPassword, user.passwordHash || '');
    if (!matches) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.userRepo.save(user);

    return ResponseHelper.success('Password changed successfully', null);
  }

  // --- Auth-support helpers, used internally (not exposed via controller) ---
  async validateCredentials(email: string, password: string): Promise<User | null> {
    const user = await this.findByEmail(email);
    if (!user) return null;

    if (user.accountLocked) {
      throw new UnauthorizedException('Account is locked. Contact an administrator.');
    }

    const matches = await bcrypt.compare(password, user.passwordHash || '');
    if (!matches) {
      await this.registerFailedLogin(user);
      return null;
    }

    if (user.failedLoginAttempts > 0) {
      user.failedLoginAttempts = 0;
      await this.userRepo.save(user);
    }

    return user;
  }

  private async registerFailedLogin(user: User): Promise<void> {
    user.failedLoginAttempts += 1;
    if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
      user.accountLocked = true;
    }
    await this.userRepo.save(user);
  }
}
