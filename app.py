from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, HttpUrl
import subprocess
import requests
import uuid
import os
import boto3

app = FastAPI()

class MergeRequest(BaseModel):
    videos: list[HttpUrl]

# Cloudflare R2 configuration - loaded from environment variables
R2_ACCESS_KEY = os.environ.get("R2_ACCESS_KEY")
R2_SECRET_KEY = os.environ.get("R2_SECRET_KEY")
R2_BUCKET_NAME = os.environ.get("R2_BUCKET_NAME", "ffmpeg")
R2_ENDPOINT = os.environ.get("R2_ENDPOINT", "https://e9dcd930400daa89a5813ed389f8d9a5.r2.cloudflarestorage.com")

# Validate required environment variables
if not R2_ACCESS_KEY or not R2_SECRET_KEY:
    raise RuntimeError("R2_ACCESS_KEY and R2_SECRET_KEY environment variables must be set")

s3 = boto3.client(
    "s3",
    endpoint_url=R2_ENDPOINT,
    aws_access_key_id=R2_ACCESS_KEY,
    aws_secret_access_key=R2_SECRET_KEY,
)

@app.post("/merge")
def merge_videos(request: MergeRequest):
    if not (2 <= len(request.videos) <= 5):
        raise HTTPException(status_code=400, detail="Must provide 2 to 5 video URLs.")

    merge_id = str(uuid.uuid4())
    work_dir = f"/tmp/{merge_id}"
    os.makedirs(work_dir, exist_ok=True)

    list_file = os.path.join(work_dir, "list.txt")

    # Download input videos
    with open(list_file, "w") as lf:
        for i, url in enumerate(request.videos):
            out_path = os.path.join(work_dir, f"input{i}.mp4")
            r = requests.get(url, stream=True)
            if r.status_code != 200:
                raise HTTPException(400, f"Failed to fetch: {url}")
            with open(out_path, "wb") as f:
                for chunk in r.iter_content(chunk_size=8192):
                    f.write(chunk)
            lf.write(f"file '{out_path}'\n")

    output_file = os.path.join(work_dir, "output.mp4")

    # Run ffmpeg concatenation
    cmd = [
        "ffmpeg",
        "-f", "concat",
        "-safe", "0",
        "-i", list_file,
        "-c", "copy",
        output_file
    ]
    try:
        subprocess.check_output(cmd, stderr=subprocess.STDOUT)
    except subprocess.CalledProcessError as e:
        raise HTTPException(status_code=500, detail=e.output.decode())

    # Upload merged file to R2
    object_key = f"{merge_id}/output.mp4"
    try:
        s3.upload_file(output_file, R2_BUCKET_NAME, object_key)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {e}")

    # Generate download URL
    download_url = f"https://videos.demoflair.com/{object_key}"

    return {
        "message": "Merge and upload successful",
        "r2_object_key": object_key,
        "download_url": download_url
    }
