"""
Test script to diagnose model loading issues.
Run this to see detailed error messages.
"""

import os
import sys
import torch

print("="*60)
print("Model Loading Diagnostic Test")
print("="*60)

# Test 1: Check checkpoint file
print("\n1. Checking checkpoint file...")
checkpoint_path = os.path.join("model", "best_model.pth")
if os.path.exists(checkpoint_path):
    size = os.path.getsize(checkpoint_path) / (1024*1024)  # MB
    print(f"   [OK] Checkpoint exists: {checkpoint_path}")
    print(f"   [OK] File size: {size:.2f} MB")
else:
    print(f"   [FAIL] Checkpoint not found: {checkpoint_path}")
    sys.exit(1)

# Test 2: Try loading checkpoint
print("\n2. Testing checkpoint loading...")
try:
    checkpoint = torch.load(checkpoint_path, map_location="cpu")
    print(f"   [OK] Checkpoint loaded successfully")
    print(f"   [OK] Checkpoint type: {type(checkpoint)}")
    if isinstance(checkpoint, dict):
        print(f"   [OK] Checkpoint keys: {list(checkpoint.keys())[:5]}...")
except Exception as e:
    print(f"   [FAIL] Failed to load checkpoint: {e}")
    sys.exit(1)

# Test 3: Check device
print("\n3. Checking device...")
device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"   [OK] Device: {device}")

# Test 4: Try loading tokenizer
print("\n4. Testing tokenizer loading...")
try:
    from model.tokenizer import load_tokenizer
    tokenizer = load_tokenizer(model_name="vinai/phobert-base")
    print("   [OK] Tokenizer loaded successfully")
except Exception as e:
    print(f"   [FAIL] Failed to load tokenizer: {e}")
    print("   This might be due to:")
    print("   - No internet connection")
    print("   - HuggingFace servers being unavailable")
    sys.exit(1)

# Test 5: Try loading model architecture
print("\n5. Testing model architecture...")
try:
    from model.model import ToxicClassifier
    model = ToxicClassifier(model_name="vinai/phobert-base", num_labels=2)
    print("   [OK] Model architecture created successfully")
except Exception as e:
    print(f"   [FAIL] Failed to create model: {e}")
    sys.exit(1)

# Test 6: Try loading weights using the actual load_model function
print("\n6. Testing weight loading using load_model function...")
try:
    from model.model import load_model
    # Use the actual load_model function (this will handle key transformation)
    loaded_model = load_model(
        checkpoint_path=checkpoint_path,
        model_name="vinai/phobert-base",
        device=device
    )
    print("   [OK] Model loaded successfully using load_model function")
    print("   [OK] Model weights loaded successfully")
except Exception as e:
    print(f"   [FAIL] Failed to load weights: {e}")
    print("\n   Possible issues:")
    print("   - Checkpoint format doesn't match model architecture")
    print("   - Model was trained with different architecture")
    print("   - Checkpoint is corrupted")
    import traceback
    traceback.print_exc()
    sys.exit(1)

print("\n" + "="*60)
print("[SUCCESS] All tests passed! Model should load correctly.")
print("="*60)

