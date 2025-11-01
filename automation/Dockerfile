# Use Node.js 20 LTS
FROM node:20

# Set working directory inside container
WORKDIR /app

# Copy package.json and install dependencies
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the automation script
COPY autoGenerateBlog.js .

# Run the automation script once and exit
CMD ["node", "autoGenerateBlog.js"]
