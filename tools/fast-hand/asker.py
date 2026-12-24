"""One thread that asks what may never answer. Whoever asks through it waits so long and no longer.

Accessibility is not made for more than one thread. Python's own pool would wait for a thread that hangs when the program ends.
"""
from concurrent.futures import Future
import queue
import threading

ANSWER_S = 5        # a healthy answer takes at most about a second (`windows.READING_S`)


class Hangs(RuntimeError):
    """No answer came in time: nobody knows what is on the screen, and the run is over."""


class Asker:
    def __init__(self, begin=lambda: None):
        """`begin()` runs first, on the thread."""
        self._questions = queue.SimpleQueue()
        threading.Thread(target=self._work, args=(begin,), name="fast-hand-a11y", daemon=True).start()

    def ask(self, question, *about):
        """What `question(*about)` gives or raises."""
        answer = Future()
        self._questions.put((answer, question, about))
        try:
            return answer.result(ANSWER_S)
        except TimeoutError:
            raise Hangs(f"accessibility gave no answer within {ANSWER_S} s") from None

    def close(self):
        self._questions.put(None)

    def _work(self, begin):
        begin()
        while todo := self._questions.get():
            answer, question, about = todo
            try:
                answer.set_result(question(*about))
            except Exception as exc:
                answer.set_exception(exc)
