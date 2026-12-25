"""The keys as he knows them, in his language. Pure."""

# As they stand on the keyboard; a letter or a function key is its own capital.
_KEYS = {
    "tr": {"return": "Enter", "space": "Boşluk", "escape": "Esc", "forwarddelete": "Delete", "pageup": "Page Up", "pagedown": "Page Down",
           "rightctrl": "Ctrl", "rightshift": "Shift", "alt": "Alt", "rightalt": "AltGr", "super": "Windows", "rightsuper": "Windows",
           "left": "Sol ok", "right": "Sağ ok", "up": "Yukarı ok", "down": "Aşağı ok", "capslock": "Caps Lock", "i": "İ",
           "mute": "Sesi kapatma", "volumeup": "Sesi açma", "volumedown": "Sesi kısma"},
    "en": {"return": "Enter", "space": "Space", "escape": "Esc", "forwarddelete": "Delete", "pageup": "Page Up", "pagedown": "Page Down",
           "rightctrl": "Ctrl", "rightshift": "Shift", "alt": "Alt", "rightalt": "AltGr", "super": "Windows", "rightsuper": "Windows",
           "left": "Left arrow", "right": "Right arrow", "up": "Up arrow", "down": "Down arrow", "capslock": "Caps Lock",
           "mute": "Mute", "volumeup": "Volume up", "volumedown": "Volume down"},
}


def keys(names, lang="tr"):
    """A key, or keys held together, as they are called on the keyboard; `names`: the tool's own."""
    return "+".join(_KEYS[lang].get(name) or name.capitalize() for name in names)
