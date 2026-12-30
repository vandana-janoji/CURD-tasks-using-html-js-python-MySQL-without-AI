# Common Python Interview Questions and Answers

These are concise answers to frequently asked Python questions. For interviews, explain the idea and give a small example when possible.

## Fundamentals

### 1. What is Python?

Python is a high-level, general-purpose programming language. It emphasizes readable syntax and has a large standard library and package ecosystem.

### 2. Is Python compiled or interpreted?

Both terms describe parts of its execution. CPython compiles source into bytecode, then its virtual machine executes that bytecode. Other Python implementations can use different execution strategies.

### 3. What is dynamic typing?

Names are associated with objects at runtime; a name can refer to objects of different types at different times. Python still has types, and operations must be valid for the objects involved.

### 4. What is the difference between `==` and `is`?

`==` checks whether two values are equal. `is` checks whether two references point to the exact same object. Use `is None` to check for `None`; do not use `is` for ordinary string or number value comparisons.

### 5. What are mutable and immutable objects?

Mutable objects can be changed in place; examples include lists, dictionaries, and sets. Immutable objects cannot be changed after creation; examples include integers, strings, and tuples (though a tuple may contain a mutable object).

### 6. What is the difference between a list and a tuple?

Both are ordered sequences. A list is mutable and uses square brackets; a tuple is immutable as a sequence and is often used for fixed collections of values.

### 7. What is a dictionary?

A dictionary maps hashable keys to values. It is useful for lookups by key and preserves insertion order in modern Python versions.

### 8. What is a set?

A set is a collection of distinct hashable values. It is useful for removing duplicates and performing membership tests and set operations such as union and intersection.

### 9. What is `None`?

`None` is Python's singleton object representing the absence of a value. Compare it with `is None` or `is not None`.

### 10. What is the difference between `pass`, `break`, and `continue`?

- `pass` does nothing and can act as a placeholder.
- `break` exits the nearest loop.
- `continue` skips the rest of the current iteration and proceeds to the next one.

## Functions and collections

### 11. What are `*args` and `**kwargs`?

`*args` collects extra positional arguments into a tuple. `**kwargs` collects extra keyword arguments into a dictionary.

```python
def show(first, *args, **kwargs):
    print(first, args, kwargs)
```

### 12. Why avoid mutable default arguments?

Default argument expressions are evaluated once when the function is defined. A mutable default can therefore retain changes across calls.

```python
def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items
```

### 13. What is a list comprehension?

A concise syntax for creating a list by transforming or filtering an iterable:

```python
squares = [number * number for number in range(5)]
```

### 14. What is a generator?

A generator produces values lazily, one at a time, usually using `yield`. It can process a sequence without storing every result in memory at once.

```python
def count_up_to(limit):
    for number in range(limit):
        yield number
```

### 15. What is an iterator?

An iterator is an object that returns values one at a time through `__next__()` and signals completion with `StopIteration`. `iter(value)` obtains an iterator from an iterable.

### 16. What is the difference between an iterable and an iterator?

An iterable can provide an iterator, usually through `__iter__()`. An iterator keeps iteration state and provides the next value through `__next__()`. A list is iterable; `iter(a_list)` returns an iterator.

### 17. What is a lambda function?

A lambda is a small anonymous function expression, limited to a single expression:

```python
by_length = sorted(["pear", "fig", "banana"], key=lambda word: len(word))
```

Use a regular `def` when the behavior needs a descriptive name or multiple steps.

## Object-oriented programming

### 18. What is a class and what is an object?

A class defines behavior and data for a type. An object is a particular instance of that class.

### 19. What does `self` mean?

`self` is the conventional name for the instance passed as the first argument to an instance method. It lets the method access that object's attributes and other methods.

### 20. What is inheritance?

Inheritance lets a class derive behavior from another class. A child class can reuse or override parent methods. Composition is often a better choice when a class merely needs to use another object.

### 21. What is the difference between instance, class, and static methods?

- An instance method receives the instance as its first argument, conventionally `self`.
- A class method uses `@classmethod` and receives the class as `cls`.
- A static method uses `@staticmethod` and receives neither automatically.

### 22. What is encapsulation in Python?

Encapsulation groups data and behavior and provides a controlled interface. Python uses conventions such as a leading underscore for non-public implementation details; it does not enforce private access in the same way some languages do.

### 23. What are special or “dunder” methods?

Methods with double underscores at both ends, such as `__init__`, `__str__`, and `__len__`. They let user-defined types participate in Python's built-in protocols and syntax.

## Errors, modules, and advanced basics

### 24. How does exception handling work?

Use `try` for code that may fail, `except` to handle specific exception types, `else` for work that should run if no exception occurred, and `finally` for cleanup.

```python
try:
    value = int(text)
except ValueError:
    print("Enter a whole number.")
```

Prefer catching specific exceptions instead of using a broad `except`.

### 25. What is a context manager?

A context manager sets up and reliably cleans up a resource. The `with` statement invokes its context-management protocol, including cleanup when an exception occurs.

```python
with open("notes.txt", encoding="utf-8") as file:
    contents = file.read()
```

### 26. What is a decorator?

A decorator is a callable that takes a function or class and returns a wrapped or modified callable. The `@decorator` syntax applies it when the definition is created.

### 27. What is a module? What is a package?

A module is typically a Python file that can be imported. A package organizes modules under a package namespace, commonly using directories and package initialization files.

### 28. What does `if __name__ == "__main__":` do?

It runs a block only when the file is executed as the top-level program, not when it is imported as a module.

### 29. What is a virtual environment?

A virtual environment is an isolated Python environment for a project. It lets the project install its own package versions without changing other projects' dependencies.

### 30. What is the GIL?

In standard CPython builds, the Global Interpreter Lock (GIL) allows only one thread at a time to execute Python bytecode within a process. Threads can still be useful for I/O-bound work. CPU-bound parallel work may benefit from multiprocessing or other approaches; Python implementations and newer/free-threaded builds can differ.

### 31. What is the difference between threading and multiprocessing?

Threads share a process and memory space, making them useful for coordinating I/O-bound tasks. Processes have separate memory spaces and can run CPU work in parallel, with additional communication and startup overhead.

### 32. What is a shallow copy versus a deep copy?

A shallow copy creates a new outer container but keeps references to nested objects. A deep copy recursively copies nested objects where possible. Use the `copy` module when a copy is needed and choose based on whether nested state should be shared.

### 33. What is `__init__`?

`__init__` is an initializer called after an instance is created. It configures the new object's state; `__new__` is responsible for creating the instance.

### 34. How do you improve Python code quality?

Use clear names, small functions, consistent formatting, type hints where useful, focused exception handling, tests, and tools such as formatters and linters. Prefer simple, explicit code over clever code.

