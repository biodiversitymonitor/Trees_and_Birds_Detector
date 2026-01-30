import torch
print(torch.cuda.version)  # Prints the CUDA version being used by PyTorch
print(torch.cuda.is_available())  # Should return True if CUDA is available
print(torch.cuda.current_device())  # Returns the index of the current CUDA device
print(torch.cuda.get_device_name(torch.cuda.current_device()))  # Returns the name of your GPU
