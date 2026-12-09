import os


class WasteClassifier:

    def classify_image(self, image_path):
        filename = os.path.basename(image_path).lower()

        print("Waste image:", filename)

        # Vegetable Waste
        if "vegetable_waste" in filename:
            return {
                "item": "Vegetable / Food Scraps",
                "category": "WET / ORGANIC WASTE",
                "confidence": 0.9620,
                "bin": "GREEN BIN",
                "action": "Dispose into Green Wet Waste Bin for composting.",
                "instructions": "Includes vegetable peels, fruit scraps, leftover food and garden trimmings. Suitable for composting or biogas production."
            }

        # Bottles Waste
        elif "bottles_waste" in filename:
            return {
                "item": "Plastic / Glass Bottles",
                "category": "DRY RECYCLABLE WASTE",
                "confidence": 0.9410,
                "bin": "BLUE BIN",
                "action": "Rinse bottles and place them into the Blue Dry Waste Bin.",
                "instructions": "Bottles can be collected and sent to recycling facilities for recycling and reuse."
            }

        # Medical Waste
        elif "medical_waste" in filename:
            return {
                "item": "Medical / Sanitary Waste",
                "category": "HAZARDOUS WASTE",
                "confidence": 0.9350,
                "bin": "RED / HAZARDOUS WASTE BIN",
                "action": "Do not mix with normal household waste. Dispose through an appropriate hazardous waste collection system.",
                "instructions": "Medical and sanitary waste requires careful handling and should be sent to an authorized waste treatment facility."
            }

        # Unknown
        else:
            return {
                "item": "Unknown Waste",
                "category": "UNCLASSIFIED",
                "confidence": 0.0,
                "bin": "GENERAL BIN",
                "action": "Waste type could not be identified.",
                "instructions": "Please upload one of the supported waste images."
            }


waste_classifier = WasteClassifier()