export class CommandHistory {
    constructor(limit = 20) {
        this.limit = limit;
        this.undoStack = [];
        this.redoStack = [];
    }

    execute(command) {
        command.do();
        this.undoStack.push(command);
        if (this.undoStack.length > this.limit) this.undoStack.shift();
        this.redoStack = [];
    }

    undo() {
        const command = this.undoStack.pop();
        if (!command) return false;
        command.undo();
        this.redoStack.push(command);
        return true;
    }

    redo() {
        const command = this.redoStack.pop();
        if (!command) return false;
        command.do();
        this.undoStack.push(command);
        return true;
    }
}

export class StateCommand {
    constructor(getState, setState, before, after) {
        this.getState = getState;
        this.setState = setState;
        this.before = structuredClone(before);
        this.after = structuredClone(after);
    }
    do() { this.setState(structuredClone(this.after)); }
    undo() { this.setState(structuredClone(this.before)); }
}
