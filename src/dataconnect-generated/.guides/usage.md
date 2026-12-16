# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.





## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { createBooking, cancelBooking, getAvailableCars, getUserBookings } from '@dataconnect/generated';


// Operation CreateBooking:  For variables, look at type CreateBookingVars in ../index.d.ts
const { data } = await CreateBooking(dataConnect, createBookingVars);

// Operation CancelBooking:  For variables, look at type CancelBookingVars in ../index.d.ts
const { data } = await CancelBooking(dataConnect, cancelBookingVars);

// Operation GetAvailableCars:  For variables, look at type GetAvailableCarsVars in ../index.d.ts
const { data } = await GetAvailableCars(dataConnect, getAvailableCarsVars);

// Operation GetUserBookings:  For variables, look at type GetUserBookingsVars in ../index.d.ts
const { data } = await GetUserBookings(dataConnect, getUserBookingsVars);


```