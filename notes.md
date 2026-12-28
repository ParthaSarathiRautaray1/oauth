1)    PRISMA

    1 schema.prisma = describes what you want.

    You define User, fields, types and mappings.
    "Generate the TypeScript code that my Node.js application will use to communicate with PostgreSQL."

    e.g =>  What exactly does schema.prisma do?

    Imagine you want a users table with three columns:

        - id
        - email
        - name
    You write:

        model User {
        id    String @id @default(uuid(7)) @db.Uuid
        email String @unique
        name  String

        @@map("users")
        }


        This file tells Prisma:

        "I WANT a PostgreSQL table called users, with these three columns and these rules."

        Important: At this moment, PostgreSQL has no idea about this file.

        It is only a blueprint that Prisma understands.



2 prisma migrate dev     {npx prisma migrate dev --name create_users} (cmd)

    create migration.sql => contains the PostgreSQL instructions to create it.

    Prisma creates and executes migration.sql.
    
    e.g => What does migration.sql do?

        Now you run:

        npx prisma migrate dev --name create_users (cmd)


        Prisma reads your schema.prisma.

        Then it checks your actual PostgreSQL database.

        Suppose the database is empty.

        Prisma understands:
        What you want (schema.prisma)
        Required

            users table
            ├── id
            ├── email
            └── name


        What currently exists (PostgreSQL)
            Empty database
            No users table


        What needs to change
            Create users table
            Add id, email and name



        So Prisma generates this SQL:

        CREATE TABLE "users" (
            "id" UUID NOT NULL,
            "email" TEXT NOT NULL,
            "name" TEXT NOT NULL,

            CONSTRAINT "users_pkey" PRIMARY KEY ("id")
        );

        CREATE UNIQUE INDEX "users_email_key"
        ON "users"("email");


        This is your migration.sql.

        The important connection:

        schema.prisma is the input. Prisma uses it to generate migration.sql.

        Migration SQL is not normally something you write yourself. Prisma generates it from the difference between your desired schema and your current database.




3 PostgreSQL

    The actual users table is created.

4 prisma generate

    Generates TypeScript Prisma Client.

5 Your Node.js application

    Uses prisma.user.create(), findUnique(), update(), etc.

6 Prisma Client =>

    Now where does Prisma Client come in?

    So far, we have created the database table.

    But there is another problem.

    Your Node.js application needs to communicate with PostgreSQL.

    For example, you want to register a user.

        You could write raw SQL:
        INSERT INTO users (id, email, name)
        VALUES (...);


    But Prisma provides a tool called Prisma Client.

    You run:

        npx prisma generate


    Prisma reads your schema.prisma and generates TypeScript code.

        This generated code knows:
        - Your User model exists.
        - Your User model has an email field.
        - Your User model has a name field.
        - Email must be unique.
        - What database operations are available.

    Now your Node.js code can do this:

        const user = await prisma.user.create({
        data: {
            email: "john@gmail.com",
            name: "John"
        }
        });


    Prisma Client converts this operation into the appropriate database query and communicates with PostgreSQL.

    You don't have to write the INSERT SQL yourself.

    npx prisma studio => to see real data in browser 




2)    ZOD

1 zod => Typescript validation library

Method	                                         Purpose

z.string()	                                Requires a string
z.object()	                                Defines an object structure
.trim()	                                    Removes surrounding spaces
.toLowerCase()	                            Converts to lowercase
.min()	                                    Sets minimum length
.max()	                                    Sets maximum length
.pipe()	                                    Passes parsed output into another schema
.refine()	                                Adds custom validation
z.email()	                                Validates email format
.safeParse()	                            Validates without throwing
z.flattenError()	                        Organizes validation errors
z.infer	                                    Extracts a TypeScript type

e.g => 

        const email = z
        .string()
        .trim()
        .toLowerCase()
        .pipe(
            z.email('Enter a valid email address')
            .max(254, 'Email is too long')
        );

        Suppose the frontend sends:
        "  JOHN@GMAIL.COM  "


        Step 1: z.string()

        Checks whether the input is a string.

        Result:
        "  JOHN@GMAIL.COM  "


        Step 2: .trim()

        Removes spaces from both ends.

        Result:
        "JOHN@GMAIL.COM"


        Step 3: .toLowerCase()

        Converts uppercase letters into lowercase.

        Result:
        "john@gmail.com"


        Step 4: .pipe()

        Now .pipe() takes the final output from the previous three operations:
        "john@gmail.com"


        And passes it to:
        z.email('Enter a valid email address')
        .max(254, 'Email is too long')


        These validations check:
        1. Is it a valid email address?
        2. Is its length at most 254 characters?


2 . How validateBody work for register and login both =>

        1. Frontend sends data
            The frontend sends this request:
            {
            "email": "  JOHN@GMAIL.COM  ",
            "name": " Rahul ",
            "password": "password123"
            }


            Your Express route might look like this:
            router.post(
            '/register',
            validateBody(registerSchema),
            registerController
            );


        There are three important steps:
        1. validateBody(registerSchema) validates the frontend data.
        2. If validation succeeds, it passes control to registerController.
        3. If validation fails, it sends an error response to the frontend.
        2. What happens inside validateBody?
        Let's go line by line.
        Step 1: Receive the schema
        export function validateBody(schema: z.ZodType): RequestHandler {


        When you write:
        validateBody(registerSchema)


        The registerSchema is passed into the schema parameter.

        So now schema contains all your validation rules:
            - Email must be valid.
            - Name must not be empty.
            - Password must have at least 8 characters.
            - Password must not exceed 72 bytes.
            Step 2: Return middleware
            return (req, res, next) => {


            This function is Express middleware.

            Express automatically provides three things:
            Parameter	Meaning
            req	Contains the frontend's request data
            res	Used to send a response to the frontend
            next	Tells Express to continue to the next middleware/controller
            Step 3: Validate frontend data
            const result = schema.safeParse(req.body ?? {});


            This is the most important line.

                Suppose the frontend sends:
                {
                "email": "  JOHN@GMAIL.COM  ",
                "name": " Rahul ",
                "password": "password123"
                }


            Express makes that data available through:
            req.body


            Then:
            schema.safeParse(req.body ?? {})


            passes the frontend data to your registerSchema.

            Zod checks each field against your validation rules.

            It also applies transformations such as trimming spaces and converting the email to lowercase.

            The result will look conceptually like this:
                {
                success: true,
                data: {
                    email: "john@gmail.com",
                    name: "Rahul",
                    password: "password123"
                }
                }


            safeParse() does not throw an exception for invalid data. It returns a result telling you whether validation succeeded or failed.

            3. What happens if validation fails?

            Imagine the frontend sends:
                {
                "email": "wrong-email",
                "name": "",
                "password": "123"
                }


            Zod checks the data and finds errors.

            Now this condition runs:
                if (!result.success) {


            Because validation failed, result.success is false.

            Then:
                res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input',
                    fields: z.flattenError(result.error).fieldErrors,
                },
                });





requireAuth middleware

jwt resource => https://chatgpt.com/c/6b32072d-3794-83ee-b867-2f1488a90499