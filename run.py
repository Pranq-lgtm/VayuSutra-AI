import os
import sys
import subprocess

def run_cmd(args):
    print(f"Running: {' '.join(args)}")
    subprocess.check_call(args)

def main():
    workspace = os.path.dirname(os.path.abspath(__file__))
    venv_dir = os.path.join(workspace, ".venv")
    
    # Choose pip/python paths based on OS
    if os.name == 'nt':
        python_bin = os.path.join(venv_dir, "Scripts", "python.exe")
        pip_bin = os.path.join(venv_dir, "Scripts", "pip.exe")
    else:
        python_bin = os.path.join(venv_dir, "bin", "python")
        pip_bin = os.path.join(venv_dir, "bin", "pip")

    # Create virtual environment if it doesn't exist
    if not os.path.exists(venv_dir):
        print("Creating virtual environment...")
        run_cmd([sys.executable, "-m", "venv", venv_dir])
    
    # Upgrade pip and install requirements
    print("Installing requirements...")
    run_cmd([python_bin, "-m", "pip", "install", "--upgrade", "pip"])
    run_cmd([python_bin, "-m", "pip", "install", "-r", os.path.join(workspace, "requirements.txt")])
    
    # Start FastAPI server
    print("Starting BreatheWise server...")
    # Add workspace to python path so app directory is importable
    env = os.environ.copy()
    env["PYTHONPATH"] = workspace
    
    # Run uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
    uvicorn_cmd = [
        python_bin, "-m", "uvicorn", 
        "app.main:app", 
        "--reload", 
        "--host", "127.0.0.1", 
        "--port", "8000"
    ]
    try:
        subprocess.run(uvicorn_cmd, env=env, check=True)
    except KeyboardInterrupt:
        print("\nStopping BreatheWise server.")

if __name__ == "__main__":
    main()
