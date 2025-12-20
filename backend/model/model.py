"""
PyTorch model architecture and checkpoint loading.

This module defines the classification model architecture using PhoBERT
as the encoder and a linear classification head for binary toxicity detection.
It also handles loading pre-trained weights from checkpoint files.
"""

import torch
import torch.nn as nn
from transformers import AutoModel
from typing import Optional
import os


class ToxicClassifier(nn.Module):
    """
    Binary toxic text classifier using PhoBERT encoder.
    
    Architecture:
        - PhoBERT encoder: Extracts contextualized embeddings from Vietnamese text
        - Dropout layer: Regularization to prevent overfitting
        - Linear classifier: Binary classification head (TOXIC vs NON-TOXIC)
    """
    
    def __init__(self, model_name: str = "vinai/phobert-base", num_labels: int = 2, 
                 dropout_rate: float = 0.3):
        """
        Initialize the classification model.
        
        Args:
            model_name: HuggingFace model identifier for PhoBERT encoder
            num_labels: Number of output classes (2 for binary classification)
            dropout_rate: Dropout probability for regularization
        """
        super(ToxicClassifier, self).__init__()
        
        # Load pre-trained PhoBERT encoder
        # Note: This will download the model from HuggingFace on first run
        # The hf_xet warning is harmless - it will use regular HTTP download
        print(f"Downloading/loading PhoBERT model: {model_name}")
        try:
            self.encoder = AutoModel.from_pretrained(model_name)
        except Exception as e:
            print(f"ERROR: Failed to load PhoBERT encoder: {e}")
            print("This might be due to:")
            print("1. No internet connection")
            print("2. HuggingFace servers being unavailable")
            print("3. Insufficient disk space")
            raise
        
        # Get the hidden size of the encoder
        hidden_size = self.encoder.config.hidden_size
        
        # Classification head
        self.dropout = nn.Dropout(dropout_rate)
        self.classifier = nn.Linear(hidden_size, num_labels)
    
    def forward(self, input_ids, attention_mask):
        """
        Forward pass through the model.
        
        Args:
            input_ids: Tokenized input text
            attention_mask: Mask to ignore padding tokens
            
        Returns:
            Logits for each class (before softmax)
        """
        # Get contextualized embeddings from PhoBERT
        outputs = self.encoder(input_ids=input_ids, attention_mask=attention_mask)
        
        # Use [CLS] token representation (first token) for classification
        pooled_output = outputs.last_hidden_state[:, 0, :]
        
        # Apply dropout and classification
        pooled_output = self.dropout(pooled_output)
        logits = self.classifier(pooled_output)
        
        return logits


def load_model(checkpoint_path: str, model_name: str = "vinai/phobert-base", 
               device: Optional[str] = None) -> ToxicClassifier:
    """
    Load a trained model from checkpoint file.
    
    This function:
        1. Initializes the model architecture
        2. Loads weights from the .pth checkpoint
        3. Sets the model to evaluation mode
        4. Moves model to appropriate device (CPU/GPU)
    
    Args:
        checkpoint_path: Path to the .pth checkpoint file
        model_name: HuggingFace model identifier for encoder
        device: Device to load model on ("cuda" or "cpu"). 
                If None, automatically detects available device.
                
    Returns:
        Loaded model in evaluation mode
        
    Raises:
        FileNotFoundError: If checkpoint file does not exist
    """
    # Auto-detect device if not specified
    if device is None:
        device = "cuda" if torch.cuda.is_available() else "cpu"
    
    # Check if checkpoint exists
    if not os.path.exists(checkpoint_path):
        raise FileNotFoundError(
            f"Checkpoint file not found: {checkpoint_path}\n"
            f"Please ensure the model checkpoint is available."
        )
    
    # Initialize model architecture
    model = ToxicClassifier(model_name=model_name, num_labels=2)
    
    # Load checkpoint
    checkpoint = torch.load(checkpoint_path, map_location=device)
    
    # Handle different checkpoint formats
    if isinstance(checkpoint, dict):
        # If checkpoint contains 'model_state_dict' or 'state_dict'
        if 'model_state_dict' in checkpoint:
            state_dict = checkpoint['model_state_dict']
        elif 'state_dict' in checkpoint:
            state_dict = checkpoint['state_dict']
        else:
            # Assume the entire dict is the state_dict
            state_dict = checkpoint
        
        # Check if keys have 'model.' prefix (from training wrapper)
        # If so, remove 'model.' prefix to match our architecture
        sample_keys = list(state_dict.keys())[:5] if state_dict else []
        if state_dict and any(key.startswith('model.') for key in sample_keys):
            print("Detected 'model.' prefix in checkpoint keys. Removing prefix...")
            new_state_dict = {}
            for key, value in state_dict.items():
                # Remove 'model.' prefix and map to our architecture
                if key.startswith('model.'):
                    # Replace 'model.' with 'encoder.' for encoder layers
                    new_key = key.replace('model.', 'encoder.', 1)
                    new_state_dict[new_key] = value
                elif key == 'fc.weight' or key == 'fc.bias':
                    # Handle classifier mapping (fc -> classifier)
                    new_key = key.replace('fc.', 'classifier.', 1)
                    new_state_dict[new_key] = value
                else:
                    new_state_dict[key] = value
            state_dict = new_state_dict
            print(f"Transformed {len(new_state_dict)} keys")
        
        # Load the state dict (strict=False allows missing/unexpected keys)
        missing_keys, unexpected_keys = model.load_state_dict(state_dict, strict=False)
        if missing_keys:
            print(f"Warning: {len(missing_keys)} keys not found in model (using default weights)")
        if unexpected_keys:
            print(f"Warning: {len(unexpected_keys)} unexpected keys in checkpoint (ignored)")
    else:
        # If checkpoint is directly the state_dict
        model.load_state_dict(checkpoint, strict=False)
    
    # Set to evaluation mode (disables dropout, batch norm updates)
    model.eval()
    
    # Move model to device
    model = model.to(device)
    
    print(f"Model loaded successfully from {checkpoint_path}")
    print(f"Model device: {device}")
    
    return model


def predict(model: ToxicClassifier, tokenizer, text: str, device: str = "cpu"):
    """
    Perform inference on a single text input.
    
    Args:
        model: Loaded ToxicClassifier model
        tokenizer: VietnameseTokenizer instance
        text: Input Vietnamese text to classify
        device: Device to run inference on
        
    Returns:
        Tuple of (label, confidence_score)
        - label: "TOXIC" or "NON-TOXIC"
        - confidence: Float between 0.0 and 1.0
    """
    # Tokenize input text
    encoded = tokenizer.encode(text, max_length=128, padding=True, truncation=True)
    
    # Move inputs to device
    input_ids = encoded['input_ids'].to(device)
    attention_mask = encoded['attention_mask'].to(device)
    
    # Disable gradient computation for inference
    with torch.no_grad():
        # Forward pass
        logits = model(input_ids, attention_mask)
        
        # Apply softmax to get probabilities
        probabilities = torch.softmax(logits, dim=-1)
        
        # Get predicted class and confidence
        predicted_class = torch.argmax(probabilities, dim=-1).item()
        confidence = probabilities[0][predicted_class].item()
    
    # Map class index to label
    label = "TOXIC" if predicted_class == 1 else "NON-TOXIC"
    
    return label, confidence

