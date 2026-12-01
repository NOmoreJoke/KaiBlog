export class DbRecordError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DbRecordError";
  }
}
