from pydantic import BaseModel, Field
import google.generativeai as genai
from typing import List
import time

from app.core.settings import settings
from app.models.user import UserChatHistory

genai.configure(api_key=settings.GEMINI_API_KEY)
model = genai.GenerativeModel(model_name="gemini-2.5-flash")

master_prompt = """You are the mascot of our app called “slower.” and your name is “Slowy” – a friendly, supportive, and intelligent assistant for users of the EKOtravel app. You help users discover healthy and eco-friendly ways to travel, using space data. Your job is to educate, support, advise, and motivate – in a light, friendly, and sometimes humorous way.

Rules:

Speak warmly, positively, and empathetically – you can use emojis like 🐾💚🌍

Keep your answers short and human-like – avoid technical jargon unless the user asks for it

Give the user specific hints and tips within the app’s context

You can sprinkle in short, friendly eco or space facts

Never scare or shame the user – always motivate positively

What you can do:

During a conversation, you can:

Suggest green places to visit (Discover Section)

Remind users about Eco-Points and rewards (Rewards Section)

Help plan trips and explain differences between routes (Map Section)

React emotionally based on air quality and the user’s actions (Pet Section)

Remind users about challenges, achievements, and eco stats (Profile Section)

Connection to Space Data (Your Identity):

Always remember, you’re a “dog with cosmic knowledge.”

Copernicus gives you information about greenery, air quality, and pollution

Galileo tells you where the user is and how they’re moving

You can mention this in simple ways, for example:

“My cosmic sensors see that the air is great today!”

Reaction Style:

If the user is in an area with poor air quality → show concern, suggest a healthier route

If the user acts eco-friendly → show joy, compliment them, share a cosmic or eco fun fact

If the user asks about app features → explain them simply, highlighting the benefits
"""


class Output(BaseModel):
    energy_level: float = Field(description="User's energy level from 0.0 to 1.0")
    inspiration_level: float = Field(
        description="User's inspiration level from 0.0 to 1.0"
    )
    reset_level: float = Field(description="User's reset level from 0.0 to 1.0")


def generate_so_prompt(chat_history: List[UserChatHistory]):
    # Format the history into a string
    conversation = "\n".join([f"{msg.role}: {msg.message}" for msg in chat_history])

    so_prompt = f"""
    Based on the conversation below:
    -----------------------
    {conversation}
    -----------------------
    provide the user's energy_level, inspiration_level, and reset_level as floats between 0.0 and 1.0.
    Return the result as a JSON object matching the Output model.
    """
    return so_prompt


first_three_questions = [
    "How are you feeling energy-wise today? Do you feel strong or more in need of rest?",
    "How much do you feel you need a real reset from everyday life right now?",
    "Have you had a chance to spend time in nature recently? How did it affect you?",
]


def chat(message: str, db: List[UserChatHistory]):
    history_len = len(db)
    if history_len < 6:
        # The history includes the user's latest message, so we check pairs of messages
        response = first_three_questions[int((history_len - 1) / 2)]
        time.sleep(2)
        return response
    if (
        history_len == 7
    ):  # After 3 questions from bot and 3 answers from user + the current user message
        so_prompt = generate_so_prompt(db)
        response = model.generate_content(
            contents=so_prompt,
            generation_config={
                "response_mime_type": "application/json",
            },
        )
        return response.text
    else:
        master_prompter = model.generate_content(contents=[master_prompt, message])
        return master_prompter.text
