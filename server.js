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

const server = new grpc.Server();

// Temporary todos
const todos = []

server.addService(todoPackage.TodoService.service, {
    createTodo: (call, callback) => { // call is the request object, callback is the response object
        const todo = call.request;
        console.log(`Creating todo: ${todo.text}`);
        todos.push({ id: todos.length + 1, text: todo.text });
        callback(null, todo); // parameter order is (error, response) 
    },
    readTodos: (call, callback) => {
        console.log('Reading todos');
        callback(null, { items: todos });
    },
    readTodosStream: (call, callback) => {
        console.log('Reading todos stream');
        todos.forEach(todo => {
            call.write(todo);
        });
        call.end();
    },
});

server.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(), (err, port) => {
    if (err) {
        return console.error(err);
    }
    console.log(`Server is running on port ${port}`);
    server.start();
});