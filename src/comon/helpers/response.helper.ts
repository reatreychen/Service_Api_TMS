import { ApiResponse } from '../interfaces/api-response.interface';

export class ResponseHelper {
    static success<T>(message: string, data: T): ApiResponse<T> {
        return { success: true, message, data };
    }

    static fail(message: string): ApiResponse<null> {
        return { success: false, message, data: null };
    }
}