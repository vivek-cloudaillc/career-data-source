import boto3
import json

# Initialize DynamoDB resource (make sure your AWS credentials are set)
dynamodb = boto3.resource('dynamodb', region_name='us-east-1')
table = dynamodb.Table('program_data')

def fetch_program_titles():
    titles = []
    response = table.scan(
        ProjectionExpression="programTitle"
    )
    items = response.get('Items', [])
    for item in items:
        # Only add if programTitle exists and is non-empty
        if "programTitle" in item and item["programTitle"]:
            titles.append({"program_title": item["programTitle"]})
    
    # If there are more items, keep scanning (pagination)
    while 'LastEvaluatedKey' in response:
        response = table.scan(
            ProjectionExpression="programTitle",
            ExclusiveStartKey=response['LastEvaluatedKey']
        )
        items = response.get('Items', [])
        for item in items:
            if "programTitle" in item and item["programTitle"]:
                titles.append({"program_title": item["programTitle"]})
    
    return titles

def save_to_json(data, filename):
    with open(filename, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=4)

if __name__ == "__main__":
    result = fetch_program_titles()
    save_to_json(result, "program_titles.json")
    print("Saved program titles to program_titles.json")
