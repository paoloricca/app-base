class RequestWorkflowVersion {
    constructor(IdAttore, IdWorkflow, CopyFromPreviousVersion) {
        this.IdAttore = IdAttore;
        this.IdWorkflow = IdWorkflow;
        this.CopyFromPreviousVersion = CopyFromPreviousVersion;
    }
}

module.exports = RequestWorkflowVersion;
