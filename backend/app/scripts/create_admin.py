from getpass import getpass

from fastapi import HTTPException
from pydantic import ValidationError
from sqlalchemy.exc import SQLAlchemyError

from app.core.roles import Role
from app.db.database import SessionLocal
from app.schemas.user import UserCreate
from app.services.user_service import create_user


def main() -> int:
    print("EDMS - Administrator Provisioning")
    print("---------------------------------")

    username = input("Username: ").strip()
    email = input("Email: ").strip()
    password = getpass("Password: ")
    confirm_password = getpass("Confirm password: ")

    if password != confirm_password:
        print("Error: Passwords do not match.")
        return 1

    try:
        user_data = UserCreate(
            username=username,
            email=email,
            password=password,
            role=Role.ADMIN
        )

    except ValidationError as exc:
        print("Validation failed:")

        for error in exc.errors():
            field = ".".join(map(str, error["loc"]))
            print(f"  {field}: {error['msg']}")

        return 1

    with SessionLocal() as db:
        try:
            user = create_user(db, user_data)

            print("Administrator created successfully.")
            print(f"User ID: {user.id}")
            print(f"Username: {user.username}")
            print(f"Role: {user.role}")

            return 0

        except HTTPException as exc:
            db.rollback()
            print(f"Error: {exc.detail}")
            return 1

        except SQLAlchemyError:
            db.rollback()
            print("Error: Database operation failed.")
            return 1


if __name__ == "__main__":
    raise SystemExit(main())