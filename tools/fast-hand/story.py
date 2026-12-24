"""What a run has done so far, as the brain is told it when its task begins anew. The brain remembers its lines and nothing
else: that `click 826 330` lay on `Move to Trash` it knows only as long as the screen shows it, and a file that is gone it
takes for one it has not found yet.
"""


class Story:
    def __init__(self):
        self._carried = []      # the acting steps carried out in this run
        self._deeds = []        # of these the ones the caller allowed and that have done something, with the file they wrote
        self.untold = False     # a deed the brain has not been told of

    def add(self, step):
        self._carried.append(step)

    def deed(self, step, file):
        """The caller allowed this step, and something came of it: this `file` was written, or (`None`) the screen has changed."""
        self._deeds.append((step, file))
        self.untold = True

    def forget_drag(self):
        """The button was let go of on the way: the brain must not hear that it was dragged."""
        pressed = max(n for n, step in enumerate(self._carried) if step.verb == "hold" and step.button)
        self._carried[pressed:] = [step for step in self._carried[pressed + 1:] if step.verb != "move"]

    def told(self, request, more=""):
        """The request with all of it, for a new task; `more`: a sentence of its own."""
        self.untold = False
        done = f"Already done in this task, do not repeat: {_lines(self._carried)}. " if self._carried else ""
        wrote = "".join(f"The caller allowed {step.raw}, and {file} was written. " for step, file in self._deeds if file)
        unsure = _lines(step for step, file in self._deeds if not file)
        deeds = (f"The caller allowed {unsure}. It was done; whether it worked, see the screen: a thing the task wanted gone that is not on it "
                 "now is gone, do not look for it elsewhere; when it is still there, or the screen asks or reports something about it, go by "
                 "that. ") if unsure else ""
        return f"{request}\n\n{done}{wrote}{deeds}{more}Go on from the screen as it is now; if the request is already fulfilled, write done."


def _lines(steps):
    return "; ".join(step.raw for step in steps)
