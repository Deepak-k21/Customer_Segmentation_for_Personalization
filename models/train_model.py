import pandas as pd
import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
import joblib
import os

# Load dataset
df = pd.read_csv('dataset/Mall_Customers.csv')

# Preprocessing
# Select features: Annual Income (k$) and Spending Score (1-100)
# The prompt mentions Age, Gender, Annual Income, Spending Score as inputs.
# However, the classic Mall Customers segmentation is usually Income vs Spending.
# Let's use all four if possible, or at least the ones that match the cluster descriptions.
# The cluster descriptions specifically mention Income and Spending.

X = df[['Annual Income (k$)', 'Spending Score (1-100)']]

# Standardize
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Train K-Means
kmeans = KMeans(n_clusters=5, init='k-means++', random_state=42)
kmeans.fit(X_scaled)

# Get clusters
clusters = kmeans.predict(X_scaled)
df['Cluster'] = clusters

# We need to map the clusters to the user's specific definitions:
# Cluster 0 → Low Income – Low Spending → Price Sensitive
# Cluster 1 → High Income – High Spending → Premium Customers
# Cluster 2 → High Income – Low Spending → Potential Upsell
# Cluster 3 → Low Income – High Spending → Discount Driven
# Cluster 4 → Average Income – Moderate Spending → Standard Customers

# Let's find the centroids to map them correctly
centroids = scaler.inverse_transform(kmeans.cluster_centers_)

# Logic to map centroids to labels
# Label 0: Low Income, Low Spending
# Label 1: High Income, High Spending
# Label 2: High Income, Low Spending
# Label 3: Low Income, High Spending
# Label 4: Avg Income, Avg Spending

# We'll calculate the rank or just manual matching for this specific dataset
# Typical 'Mall_Customers' result with K=5:
# - High Inc, High Spend (~85, ~80)
# - High Inc, Low Spend (~85, ~20)
# - Low Inc, Low Spend (~25, ~20)
# - Low Inc, High Spend (~25, ~80)
# - Average (~55, ~50)

mapping = {}
for i, (inc, spend) in enumerate(centroids):
    if inc < 40 and spend < 40:
        mapping[i] = 0 # Price Sensitive
    elif inc > 70 and spend > 70:
        mapping[i] = 1 # Premium
    elif inc > 70 and spend < 40:
        mapping[i] = 2 # Potential Upsell
    elif inc < 40 and spend > 70:
        mapping[i] = 3 # Discount Driven
    else:
        mapping[i] = 4 # Standard

# Create a wrapper or a way to ensure the prediction returns the mapped cluster
def predict_cluster(inc, spend, scaler, model, mapping):
    data = np.array([[inc, spend]])
    scaled_data = scaler.transform(data)
    cluster = model.predict(scaled_data)[0]
    return mapping[cluster]

# Save model and scaler
if not os.path.exists('models'):
    os.makedirs('models')

joblib.dump(kmeans, 'models/kmeans_model.pkl')
joblib.dump(scaler, 'models/scaler.pkl')
joblib.dump(mapping, 'models/cluster_mapping.pkl')

print("Model, Scaler and Mapping saved successfully.")
