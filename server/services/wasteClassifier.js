const axios = require('axios');

/**
 * Classify waste image using Roboflow Classification API.
 * Returns { wasteType: 'Degradable'|'Non-Degradable'|'Unknown', confidence: Number }
 * Never throws — returns 'Unknown' on any failure.
 */
const classifyWaste = async (imageUrl) => {
    try {
        const apiKey = process.env.ROBOFLOW_API_KEY;

        if (!apiKey || apiKey === 'your_roboflow_api_key_here') {
            console.warn('Roboflow API key not configured — skipping classification');
            return { wasteType: 'Unknown', confidence: 0 };
        }

        // Only classify images with a public URL (Cloudinary)
        if (!imageUrl || !imageUrl.startsWith('http')) {
            console.warn('Image URL is not a public URL — skipping classification');
            return { wasteType: 'Unknown', confidence: 0 };
        }

        const MODEL_ID = 'campus-waste-classifier';
        const MODEL_VERSION = '5';
        const apiUrl = `https://serverless.roboflow.com/${MODEL_ID}/${MODEL_VERSION}`;

        console.log(`Classifying waste image: ${imageUrl.substring(0, 80)}...`);

        // Roboflow hosted image inference: pass image URL as query param, empty body
        const response = await axios({
            method: 'POST',
            url: apiUrl,
            params: {
                api_key: apiKey,
                image: imageUrl,
            },
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            data: '',
            timeout: 15000,
        });

        const predictions = response.data;
        console.log('Roboflow response:', JSON.stringify(predictions).substring(0, 300));

        // Roboflow classification response has a "top" field and "confidence"
        if (predictions && predictions.top) {
            const topClass = predictions.top.toLowerCase();
            let wasteType = 'Unknown';

            if (topClass.includes('non') || topClass.includes('non-degrad') || topClass.includes('nondegrad')) {
                wasteType = 'Non-Degradable';
            } else if (topClass.includes('degrad') || topClass.includes('bio')) {
                wasteType = 'Degradable';
            }

            const confidence = predictions.confidence || 0;
            console.log(`Waste classified as: ${wasteType} (confidence: ${(confidence * 100).toFixed(1)}%)`);
            return { wasteType, confidence: Math.round(confidence * 100) / 100 };
        }

        // Some models return predictions array
        if (predictions && predictions.predictions && Array.isArray(predictions.predictions)) {
            const sorted = predictions.predictions.sort((a, b) => b.confidence - a.confidence);
            if (sorted.length > 0) {
                const topClass = (sorted[0].class || '').toLowerCase();
                let wasteType = 'Unknown';

                if (topClass.includes('non') || topClass.includes('non-degrad')) {
                    wasteType = 'Non-Degradable';
                } else if (topClass.includes('degrad') || topClass.includes('bio')) {
                    wasteType = 'Degradable';
                }

                const confidence = sorted[0].confidence || 0;
                console.log(`Waste classified as: ${wasteType} (confidence: ${(confidence * 100).toFixed(1)}%)`);
                return { wasteType, confidence: Math.round(confidence * 100) / 100 };
            }
        }

        console.warn('Unexpected Roboflow response format:', JSON.stringify(predictions));
        return { wasteType: 'Unknown', confidence: 0 };
    } catch (error) {
        if (error.response) {
            console.error(`Waste classification failed [${error.response.status}]:`, error.response.data);
        } else {
            console.error('Waste classification failed:', error.message || error);
        }
        return { wasteType: 'Unknown', confidence: 0 };
    }
};

module.exports = { classifyWaste };
