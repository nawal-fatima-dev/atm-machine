balance = 50000
correct_pin = 1234

print("Welcome to Nawal ATM")
attempts = 0

while attempts < 3:
    pin = int(input("Enter your PIN: "))

    if pin == correct_pin:
        print("Login successful")
        break
    else:
        attempts = attempts + 1
        print("Wrong PIN. Attempts left:", 3 - attempts)
else:
    print("Card blocked. Please contact your bank.")
    exit()
while True:
    print("\n--- ATM Menu ---")
    print("1. Check Balance")
    print("2. Withdraw Money")
    print("3. Deposit Money")
    print("4. Exit")

    choice = input("Enter your choice (1-4): ")

    if choice == "1":
        print("Your current balance is Rs.", balance)

    elif choice == "2":
        amount = int(input("Enter amount to withdraw: "))

        if amount <= 0:
            print("Invalid amount")
        elif amount > balance:
            print("Insufficient balance")
        else:
            balance = balance - amount
            print("Please collect your cash:", amount)
            print("Remaining balance is Rs.", balance)

    elif choice == "3":
        amount = int(input("Enter amount to deposit: "))

        if amount <= 0:
            print("Invalid amount")
        else:
            balance = balance + amount
            print("Deposit successful")
            print("Your new balance is Rs.", balance)

    elif choice == "4":
        print("Thank you for using Nawal ATM")
        break

    else:
        print("Invalid choice. Please select 1 to 4")