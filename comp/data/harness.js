/* Helper code that runs before the tests when "Run checks" is pressed.
   It is plain Python, executed in the same namespace as the student's code and the tests.
   Tests call check_close / check_true / check_raises, which record pass or fail without stopping. */
window.COMP_HARNESS = String.raw`
import numpy as _np

_results = []

def _fmt(x):
    try:
        arr = _np.asarray(x)
        if arr.ndim == 0:
            return f"{float(arr):.8g}"
        return _np.array2string(arr, precision=6, threshold=6)
    except Exception:
        return repr(x)

def _record(name, ok, detail=""):
    _results.append([str(name), bool(ok), str(detail)])

def check_close(name, fn, expected, rtol=1e-6, atol=0.0):
    """Pass if fn() is numerically close to expected."""
    try:
        got = fn()
        ok = bool(_np.allclose(got, expected, rtol=rtol, atol=atol))
        if ok:
            _record(name, True, "got " + _fmt(got))
        else:
            _record(name, False, "got " + _fmt(got) + ", expected about " + _fmt(expected))
    except Exception as e:
        _record(name, False, type(e).__name__ + ": " + str(e))

def check_true(name, fn):
    """Pass if fn() is truthy, or (truthy, detail)."""
    try:
        out = fn()
        if isinstance(out, tuple):
            _record(name, out[0], out[1])
        else:
            _record(name, out)
    except Exception as e:
        _record(name, False, type(e).__name__ + ": " + str(e))

def check_raises(name, fn, exc=Exception):
    """Pass if fn() raises exc."""
    try:
        fn()
        _record(name, False, "no exception was raised")
    except exc:
        _record(name, True)
    except Exception as e:
        _record(name, False, "wrong exception: " + type(e).__name__)
`;
