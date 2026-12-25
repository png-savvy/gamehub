"""Who sounds like what. One designed Gemini voice per person, made once (python3 tools/voices.py design) and kept in cast.json.
The children are ready-made light adult voices (LIBRARY), the way animated films do it."""
CAST = {
    'TINY': ('male', 'en-US', 'A big, gentle American man of thirty with a warm, open tenor voice. Bright, curious and completely sincere, like a very kind overgrown boy. Natural and conversational.'),
    'HAZEL': ('female', 'en-GB', 'A small, sharp-minded English grandmother in her seventies with a soft, slightly cracked voice and a gentle northern accent. Brisk and loving.'),
    'SANTA': ('male', 'en-GB', 'A big old English man in his seventies with a deep, round, velvety bass voice and a chuckle never far away. Slow and kind.'),
    'FRANK': ('male', 'en-US', 'A New York businessman of fifty-nine with a gravelly baritone and a New York accent. Fast, impatient and tired, with warmth buried underneath.'),
    'KROLL': ('female', 'en-GB', 'A wealthy, elegant woman of seventy with a low, cool, smoky voice and a refined English accent. Slow and precise.'),
    'DEE': ('female', 'en-US', 'A New York cab driver in her fifties, a Black American woman with a rich, husky alto voice. Unhurried, wry and kind.'),
    'PELL': ('male', 'en-US', 'A New York policeman in his forties with a plain, slightly nasal voice and a New York accent. Weary and decent.'),
    'CAROL': ('female', 'en-US', 'An American mother in her forties with a soft, clear, mid-range voice. Patient, wise and a little tired.'),
    'ELF': ('male', 'en-IE', 'A tiny old workshop elf with a light, thin, reedy voice and a soft Irish accent. Quick, earnest and proud of his work.'),
    'ROBBER': ('male', 'en-US', 'A nervous American man in his thirties with a low, rough, unsteady voice. Not cut out for crime.'),
    'PETRA': ('female', 'en-US', 'A Greek-American secretary in her sixties with a dry, deep voice and a light Greek accent. Forty years of patience.'),
    'GUARD': ('female', 'en-CA', 'A Canadian border guard in her thirties with a flat, bored, mid-range voice at the end of a night shift.'),
    'BARB': ('female', 'en-US', 'A farmer from Ohio in her fifties with a warm, broad Midwestern voice. Calm and practical.'),
}
LIBRARY = {'MO': 'leda', 'KID': 'zephyr', 'INGRID': 'achernar'}
