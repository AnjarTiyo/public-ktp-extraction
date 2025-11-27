# Use Bun official image as base
FROM oven/bun:1 as base
WORKDIR /app

# Install system dependencies for Tesseract OCR and image processing
RUN apt-get update && apt-get install -y \
    tesseract-ocr \
    tesseract-ocr-ind \
    libtesseract-dev \
    libleptonica-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package.json bun.lockb bunfig.toml ./

# Install dependencies
RUN bun install --frozen-lockfile

# Copy source code and training data
COPY src ./src
COPY ind.traineddata ./

# Copy training data to Tesseract directory (if using custom trained data)
RUN if [ -f ind.traineddata ]; then \
    mkdir -p /usr/share/tesseract-ocr/5/tessdata && \
    cp ind.traineddata /usr/share/tesseract-ocr/5/tessdata/; \
    fi

# Expose port
EXPOSE 3000

# Set environment variable for port
ENV PORT=3000

# Run the application
CMD ["bun", "start"]
