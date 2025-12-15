const x = setInterval(() => console.log("x"), 10);

const y = setTimeout(() => x.close(), 50);
