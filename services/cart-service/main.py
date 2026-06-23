from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

carts = {
    "c-1": {
        "id": "c-1",
        "userId": "u-1",
        "status": "open",
        "createdAt": "2025-06-20T10:30:00Z",
        "items": [
            {"id": "i-1", "title": "Tênis Nike Air Max 270", "price": 599.90, "quantity": 1},
            {"id": "i-2", "title": "Meia Esportiva Pack c/3", "price": 49.90, "quantity": 2},
            {"id": "i-3", "title": "Palmilha Ortopédica", "price": 89.00, "quantity": 1},
        ],
    },
    "c-2": {
        "id": "c-2",
        "userId": "u-2",
        "status": "open",
        "createdAt": "2025-06-21T14:15:00Z",
        "items": [
            {"id": "i-4", "title": 'MacBook Pro M3 14"', "price": 15999.00, "quantity": 1},
            {"id": "i-5", "title": "Magic Mouse", "price": 799.00, "quantity": 1},
        ],
    },
}


@app.get("/carts/{cart_id}")
def get_cart(cart_id: str):
    cart = carts.get(cart_id)
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
    return cart
