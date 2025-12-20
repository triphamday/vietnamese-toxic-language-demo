"""
Tokenizer module for Vietnamese text preprocessing.

This module handles loading and using the PhoBERT tokenizer,
which is specifically designed for Vietnamese language processing.
PhoBERT is a BERT-based model pre-trained on Vietnamese text corpus.
"""

from transformers import AutoTokenizer
import os


class VietnameseTokenizer:
    """
    Wrapper class for PhoBERT tokenizer.
    
    PhoBERT (Phở BERT) is a state-of-the-art Vietnamese language model
    based on BERT architecture, pre-trained on large Vietnamese text corpus.
    """
    
    def __init__(self, model_name: str = "vinai/phobert-base"):
        """
        Initialize the PhoBERT tokenizer.
        
        Args:
            model_name: HuggingFace model identifier for PhoBERT
                       Default: "vinai/phobert-base"
        """
        self.model_name = model_name
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
    
    def encode(self, text: str, max_length: int = 128, padding: bool = True, 
               truncation: bool = True, return_tensors: str = "pt"):
        """
        Tokenize and encode Vietnamese text.
        
        Args:
            text: Input Vietnamese text to tokenize
            max_length: Maximum sequence length (default: 128)
            padding: Whether to pad sequences to max_length
            truncation: Whether to truncate sequences exceeding max_length
            return_tensors: Format of returned tensors ("pt" for PyTorch)
            
        Returns:
            Dictionary containing input_ids, attention_mask, etc.
        """
        return self.tokenizer(
            text,
            max_length=max_length,
            padding=padding,
            truncation=truncation,
            return_tensors=return_tensors
        )
    
    def get_tokenizer(self):
        """Return the underlying tokenizer object."""
        return self.tokenizer


def load_tokenizer(model_name: str = "vinai/phobert-base") -> VietnameseTokenizer:
    """
    Factory function to load and return a VietnameseTokenizer instance.
    
    Args:
        model_name: HuggingFace model identifier
        
    Returns:
        VietnameseTokenizer instance
    """
    return VietnameseTokenizer(model_name=model_name)

