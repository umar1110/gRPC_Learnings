const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const packageDefinition = protoLoader.loadSync('proto/todo.proto', {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
});

const grpcObject = grpc.loadPackageDefinition(packageDefinition);
const todoPackage = grpcObject.todoPackage;

const client = new todoPackage.TodoService('localhost:50051', grpc.credentials.createInsecure());


const todoText = process.argv[2];
if (!todoText) {
    console.error('Please provide a todo text');
    process.exit(1);
}

// Unary RPC 
client.createTodo({ id: 1, text: todoText }, (err, response) => {
    if (err) {
        return console.error(err);
    }
    console.log(`Created todo: ${response.text}`);
});

client.readTodos({}, (err, response) => {
    if (err) {
        return console.error(err);
    }
    console.log(`Read todos:`);
    response.items.forEach(item => {
        console.log(`${item.id}: ${item.text}`);
    });
});


// Client-side streaming RPC
const call = client.readTodosStream();

call.on('data', (todo) => {
    console.log(`Todo: ${todo.text}`);
});

call.on('end', () => {
    console.log('No more todos');
});