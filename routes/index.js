      const express = require('express')
const router = express.Router()
     const User = require('../models/User');
const Book = require('../models/Book')

router.post('/add-user', async (req, res) => {
  try {
    const user = new User(req.body)
         await user.save()
            res.status(201).json(user)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})
router.post('/add-book', async (req, res) => {
  try {
         const book = new Book(req.body)
    await book.save()
         res.status(201).json(book)
  }          catch (err) {
    res.status(400).json({ error: err.message })
  }
});

router.post('/rent-book', async (req, res) => {
  try {
    const { userId, bookId } = req.body;

    const user = await User.findById(userId);
    const book = await Book.findById(bookId);

    if (!user || !book) return res.status(404).json({ error: 'User or Book not found' });

    if (!user.rentedBooks.includes(bookId)) {
      user.rentedBooks.push(bookId);
      await user.save();
    }

    if (!book.rentedBy.includes(userId)) {
      book.rentedBy.push(userId);
      await book.save();
    }

    res.status(200).json({ message: 'Book rented successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
})
router.post('/return-book', async (req, res) => {
  try {
    const { userId, bookId } = req.body;

    const user = await User.findById(userId);
    const book = await Book.findById(bookId);

    if (!user || !book) return res.status(404).json({ error: 'User or Book not found' });

    user.rentedBooks = user.rentedBooks.filter(b => b.toString() !== bookId);
    book.rentedBy = book.rentedBy.filter(u => u.toString() !== userId);

    await user.save();
    await book.save();

    res.status(200).json({ message: 'Book returned successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
})
router.get('/user-rentals/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).populate('rentedBooks')
           if (!user) return res.status(404).json({ error: 'User not found' })
             res.json(user)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})
           router.get('/book-renters/:bookId', async (req, res) => {
  try {
    const book = await Book.findById(req.params.bookId).populate('rentedBy')
           if (!book) return res.status(404).json({ error: 'Book not found' })
    res.json(book)
  } catch (err) {
            res.status(500).json({ error: err.message });
  }
})
router.put('/update-book/:bookId', async (req, res) => {
  try {
          const updated = await Book.findByIdAndUpdate(req.params.bookId, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: 'Book not found' });
           res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})
router.delete('/delete-book/:bookId', async (req, res) => {
  try {
          const bookId = req.params.bookId
    const book = await Book.findByIdAndDelete(bookId)

    if (!book) return res.status(404).json({ error: 'Book not found' })
           await User.updateMany(
      { rentedBooks: bookId },
      { $pull: { rentedBooks: bookId } }
    )
         res.json({ message: 'Book deleted and user rentals updated' })
  } catch (err) {
           res.status(500).json({ error: err.message })
  }
})
module.exports = router