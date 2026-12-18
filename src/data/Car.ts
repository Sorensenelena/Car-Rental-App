export class Car {
    model: string;
    serialNumber: number;
    location: number;

    constructor(model: string, serialNumber: number, location: number) {
        this.model = model;
        this.serialNumber = serialNumber;
        this.location = location;
    }
}