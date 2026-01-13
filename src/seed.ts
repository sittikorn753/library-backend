import dotenv from 'dotenv';
import connectDB from './config/database';
import Book from './models/Book';
import Reservation from './models/Reservation';

dotenv.config();

const books = [
  {
    title: "The Little Prince", 
    author: "Antoine De Saint-Exupery",
    description: 'นิทานปรัชญาเกี่ยวกับเจ้าชายน้อยจากดาวเคราะห์น้อย',
    pages: 96,
    status: 'available',
  },
  {
    title: "1984", 
    author: "George Orwell",
    description: 'นวนิยายดิสโทเปียเกี่ยวกับสังคมเผด็จการที่ถูกควบคุม',
    pages: 328,
    status: 'available',
  },
  {
    title: "Harry Potter and The Sorcerer's Stone", 
    author: "J.K. Rowling",
    description: 'การผจญภัยของพ่อมดน้อยที่โรงเรียนฮอกวอตส์',
    pages: 309,
    status: 'available',
  },
  {
    title: "Romeo and Juliet", 
    author: "William Shakespeare",
    description: 'โศกนาฏกรรมรักอมตะของคู่รักจากตระกูลศัตรู',
    pages: 183,
    status: 'available',
  },
  {
    title: "Animal Farm", 
    author: "George Orwell",
    description: 'นิทานเปรียบเทียบการปฏิวัติและอำนาจนิยม',
    pages: 112,
    status: 'available',
  },
  {
    title: "To Kill a Mockingbird", 
    author: "Harper Lee",
    description: 'เรื่องราวเกี่ยวกับความยุติธรรมและอคติทางเชื้อชาติ',
    pages: 324,
    status: 'available',
  },
];

const seedData = async () => {
  try {
    await connectDB();

    await Book.deleteMany({});
    await Reservation.deleteMany({});
    console.log('✅ ลบข้อมูลเก่าเรียบร้อย');

    const createdBooks = await Book.insertMany(books);
    console.log(`✅ เพิ่มหนังสือ ${createdBooks.length} เล่ม`);

    console.log('\n📚 รายการหนังสือ:');
    createdBooks.forEach((book, index) => {
      console.log(`${index + 1}. ${book.title} - ${book.author} [${book.status}]`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

seedData();