import { User } from './User';
import { Car } from './Car';


class Booking {
    user: User;
    car: Car;
    startDate: Date;
    endDate: Date;

    constructor(user: User, car: Car, startDate: Date, endDate: Date) {
        this.user = user;
        this.car = car;
        this.startDate = startDate;
        this.endDate = endDate;
    }
}