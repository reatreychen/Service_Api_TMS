"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportExportFormat = exports.TicketStatus = exports.TicketPriority = void 0;
var TicketPriority;
(function (TicketPriority) {
    TicketPriority["LOW"] = "LOW";
    TicketPriority["MEDIUM"] = "MEDIUM";
    TicketPriority["HIGH"] = "HIGH";
    TicketPriority["CRITICAL"] = "CRITICAL";
})(TicketPriority || (exports.TicketPriority = TicketPriority = {}));
var TicketStatus;
(function (TicketStatus) {
    TicketStatus["OPEN"] = "OPEN";
    TicketStatus["ASSIGNED"] = "ASSIGNED";
    TicketStatus["IN_PROGRESS"] = "IN_PROGRESS";
    TicketStatus["PENDING"] = "PENDING";
    TicketStatus["RESOLVED"] = "RESOLVED";
    TicketStatus["CLOSED"] = "CLOSED";
})(TicketStatus || (exports.TicketStatus = TicketStatus = {}));
var ReportExportFormat;
(function (ReportExportFormat) {
    ReportExportFormat["CSV"] = "CSV";
    ReportExportFormat["PDF"] = "PDF";
})(ReportExportFormat || (exports.ReportExportFormat = ReportExportFormat = {}));
//# sourceMappingURL=index.js.map