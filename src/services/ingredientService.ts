
export function normalizeIngredient(ingredient: string) {
    
    let normalized = ingredient.toLowerCase().trim();

    if (normalized.endsWith("es")) {
        normalized = normalized.slice(0, -2);
    } else if (normalized.endsWith("s")) {
        normalized = normalized.slice(0, -1);
    }

    return normalized;
}