# LastBite

## 1. Team

| Name | Student ID | Tutorial group | GitHub username |
|---|---|---|---|
| Yehia Sherif | 22002664 | T3 | Yehiasherif06 |
| Yassin Azhary | 22002539 | T3 | yassinazhary |
| Mohamed Adel | 22002506 | T3 | MohamedAdel610 |
| Omar Elfeky | 22002522 | T3 | OmarAlfeky |

## 2. The idea

LastBite is a web application that helps bakeries, cafés and restaurants sell food that is still good but left over near closing time, instead of throwing it away. Shop owners post "last bite" deals at a discount shortly before they close, and students and other nearby customers reserve them and pick them up before the shop closes. Shops recover some money from food they would otherwise waste, customers get good food cheaply, and less food ends up in the bin.

## 3. Features

### 3.1 The full product

Everything the complete product could do. Features marked *(not in this course)* will not be built.

- Customers and shop owners register and log in, with a role chosen at sign-up.
- Shop owners create and manage a shop profile: name, type, area, address, closing time.
- Shop owners post discounted deals with a quantity and a pickup window, and edit or remove them.
- Customers browse today's deals and reserve one or more portions.
- Customers cancel a reservation before the pickup window ends.
- Shop owners confirm that a customer picked up their order, or mark them as a no-show.
- *(not in this course)* Customers review and rate a shop after a completed pickup.
- *(not in this course)* Online payment through InstaPay, Vodafone Cash or a card.
- *(not in this course)* A map of nearby shops, with search by distance.
- *(not in this course)* Push notifications when a favourite shop posts a new deal.
- *(not in this course)* A "surprise bag" deal type, where the customer doesn't know the exact items.
- *(not in this course)* Statistics for shops: kilograms of food saved, money recovered.
- *(not in this course)* An admin dashboard to verify shops and remove fake accounts.

### 3.2 Use cases

#### Use case 1: Register and log in

- **What the user does:** A new user opens the Register page and enters their name, email, password and role (customer or shop owner). A returning user opens the Login page and enters their email and password.
- **What they see:** After registering or logging in, they are taken to the home page and see their name in the navigation bar. A shop owner also sees a "My shop" link. A wrong password shows the message "Invalid email or password". Pages that need a logged-in user redirect to the Login page.
- **What is stored:** A new `User` document with the name, email, role and the bcrypt hash of the password, never the password itself. The API returns a JWT, which the front end keeps and sends with every request that needs a user.

#### Use case 2: Manage my shop (shop owner)

- **What the user does:** A shop owner opens "My shop" and fills in a form with the shop's name, type (bakery, café, restaurant, supermarket), area, address and closing time. Later they can edit these details or delete the shop.
- **What they see:** The shop's details on the "My shop" page, and the shop in the public list of shops. After an edit, the new details appear straight away. After a delete, the shop and its deals no longer appear anywhere.
- **What is stored:** A `Shop` document linked to the owner's `User` id. Edits update that document. A delete removes the shop and its deals.

#### Use case 3: Post a deal (shop owner)

- **What the user does:** On "My shop", the shop owner clicks "New deal" and enters a title (for example "Box of 6 croissants"), a description, the original price, the discounted price, the quantity available and the pickup window (from–to time). They can edit a deal or delete it.
- **What they see:** The new deal in their shop's list of deals and on the home page's "Today's deals" list, with the discount shown as a percentage. The form shows an error if the discounted price is not lower than the original price, or if the quantity is less than 1.
- **What is stored:** A `Deal` document linked to the shop, with all the fields above and a `quantityLeft` that starts equal to the quantity. Edits update it, and a delete removes it.

#### Use case 4: Reserve and cancel a deal (customer)

- **What the user does:** A customer opens a deal from "Today's deals", chooses how many portions they want, and clicks "Reserve". Later, on "My reservations", they can cancel a reservation that has not been picked up yet.
- **What they see:** A confirmation with a pickup code (for example `LB-4821`), the shop's address and the pickup window. The reservation appears on "My reservations" with the status "Reserved". If not enough portions are left, they see "Only N left". After a cancel, the status changes to "Cancelled".
- **What is stored:** A `Reservation` document linked to the customer and the deal, with the quantity, the pickup code and the status `reserved`. The deal's `quantityLeft` goes down by the quantity reserved. On a cancel, the status becomes `cancelled` and the quantity goes back to the deal.

#### Use case 5: Confirm pickups (shop owner)

- **What the user does:** A shop owner opens "Today's reservations", which lists every reservation for their deals. When a customer arrives, the owner searches for the pickup code and clicks "Picked up". If the pickup window ends and the customer never came, the owner clicks "No-show".
- **What they see:** Each reservation with the customer's name, the deal, the quantity, the pickup code and the status. After a click, the status changes to "Picked up" or "No-show" and the reservation moves to the "Done" list.
- **What is stored:** The reservation's status changes to `picked_up` or `no_show`, and the time of the change is saved. On a no-show, the portions go back to the deal's `quantityLeft`.

## 4. Who owns what

| Use case | Owner |
|---|---|
| 1. Register and log in | Yehia Sherif |
| 2. Manage my shop | Yassin Azhary |
| 3. Post a deal | Mohamed Adel |
| 4. Reserve and cancel a deal | Omar Elfeky |
| 5. Confirm pickups | Yehia Sherif |

## 5. Data model

```js
// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // bcrypt hash, never the plain password
    role: { type: String, enum: ['customer', 'owner'], default: 'customer' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
```

```js
// models/Shop.js
const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['bakery', 'cafe', 'restaurant', 'supermarket'], required: true },
    area: { type: String, required: true },
    address: { type: String, required: true },
    closingTime: { type: String, required: true }, // e.g. "23:00"
  },
  { timestamps: true }
);

module.exports = mongoose.model('Shop', shopSchema);
```

```js
// models/Deal.js
const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema(
  {
    shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    originalPrice: { type: Number, required: true, min: 0 },
    discountedPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    quantityLeft: { type: Number, required: true, min: 0 },
    pickupFrom: { type: Date, required: true },
    pickupTo: { type: Date, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Deal', dealSchema);
```

```js
// models/Reservation.js
const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    deal: { type: mongoose.Schema.Types.ObjectId, ref: 'Deal', required: true },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
    quantity: { type: Number, required: true, min: 1 },
    pickupCode: { type: String, required: true },
    status: {
      type: String,
      enum: ['reserved', 'cancelled', 'picked_up', 'no_show'],
      default: 'reserved',
    },
    statusChangedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reservation', reservationSchema);
```

## 6. Run it locally

You need [Node.js](https://nodejs.org) (version 20 or newer) and a MongoDB Atlas database.

**1. Get the code**

```
git clone https://github.com/Yehiasherif06/LastBite.git
cd LastBite
```

**2. Set up the back end**

```
cd backend
npm install
```

Copy `backend/.env.example` to a new file called `backend/.env` and fill in both variables:

```
MONGODB_URI=<your MongoDB Atlas connection string>
JWT_SECRET=<any long random string>
```

| Variable | What it is for |
|---|---|
| `MONGODB_URI` | The connection string of the MongoDB Atlas database where users, shops, deals and reservations are saved. Copy it from Atlas: Connect → Drivers. |
| `JWT_SECRET` | The secret used to sign and check the login tokens (JWTs). Any long random string works; keep it private. |

The `.env` file is never committed. Only `.env.example` is, with the same names and no values.

Start it:

```
npm run dev
```

It should print `Server running on port 3000` and `MongoDB connected`.

**3. Set up the front end**

Open a second terminal, then:

```
cd frontend
npm install
npm run dev
```

Open the address it prints, usually http://localhost:5173. The home page shows "API status: ok" when the back end is running.

> On Windows PowerShell, if `npm` is blocked, use `npm.cmd` instead.