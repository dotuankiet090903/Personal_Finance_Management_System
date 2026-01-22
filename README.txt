Create and Activate Virtual Environment:

1. On Windows: 

python -m venv .venv
.venv\Scripts\activate

2. Install Dependencies:

pip install -r requirements.txt

3. Run the FastAPI App

uvicorn main:app --reload

4. Run redis Docker 

Start everything:
	docker-compose up --build

Run in background:
	docker-compose up -d

Stop: 
	docker-compose down