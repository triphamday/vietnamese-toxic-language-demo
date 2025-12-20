"""
Pydantic schemas for request and response validation.

This module defines the data structures used for API communication,
ensuring type safety and automatic validation of incoming requests
and outgoing responses.
"""

from pydantic import BaseModel, Field


class TextInput(BaseModel):
    """
    Request schema for text classification endpoint.
    
    Attributes:
        text: Vietnamese text to be classified for toxicity
    """
    text: str = Field(
        ...,
        description="Vietnamese text comment to classify",
        min_length=1,
        max_length=1000
    )


class PredictionResponse(BaseModel):
    """
    Response schema for classification prediction.
    
    Attributes:
        label: Binary classification result (TOXIC or NON-TOXIC)
        confidence: Confidence score ranging from 0.0 to 1.0
    """
    label: str = Field(
        ...,
        description="Classification label: 'TOXIC' or 'NON-TOXIC'"
    )
    confidence: float = Field(
        ...,
        description="Confidence score of the prediction (0.0 to 1.0)",
        ge=0.0,
        le=1.0
    )


class StreamMessage(BaseModel):
    """
    Schema for WebSocket streaming messages.
    
    This message is broadcast to all connected dashboard clients
    whenever a new comment is classified.
    
    Attributes:
        text: The original Vietnamese comment text
        label: Classification result (TOXIC or NON-TOXIC)
        confidence: Confidence score (0.0 to 1.0)
    """
    text: str = Field(..., description="Original Vietnamese comment text")
    label: str = Field(..., description="Classification label: 'TOXIC' or 'NON-TOXIC'")
    confidence: float = Field(
        ...,
        description="Confidence score of the prediction (0.0 to 1.0)",
        ge=0.0,
        le=1.0
    )

