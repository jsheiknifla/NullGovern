"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActivityEvent = void 0;
var ActivityEvent;
(function (ActivityEvent) {
    ActivityEvent["RECORD_CREATED"] = "record_created";
    ActivityEvent["RECORD_UPDATED"] = "record_updated";
    ActivityEvent["STATUS_CHANGED"] = "status_changed";
    ActivityEvent["APPROVAL_REQUESTED"] = "approval_requested";
    ActivityEvent["APPROVED"] = "approved";
    ActivityEvent["REJECTED"] = "rejected";
    ActivityEvent["COMMENT_ADDED"] = "comment_added";
    ActivityEvent["ATTACHMENT_UPLOADED"] = "attachment_uploaded";
    ActivityEvent["ASSIGNMENT_CHANGED"] = "assignment_changed";
    ActivityEvent["PERMISSION_CHANGED"] = "permission_changed";
    ActivityEvent["WORKFLOW_TRANSITION"] = "workflow_transition";
    ActivityEvent["RECORD_ARCHIVED"] = "record_archived";
    ActivityEvent["RECORD_RESTORED"] = "record_restored";
})(ActivityEvent || (exports.ActivityEvent = ActivityEvent = {}));
//# sourceMappingURL=activity.interface.js.map