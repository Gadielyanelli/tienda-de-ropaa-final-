# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Tienda de ropa API

La app consume el backend FastAPI del directorio `tiendaderopa`. Desde ese directorio, instala las dependencias del backend y arráncalo:

```bash
python -m pip install fastapi "uvicorn[standard]"
python -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

La documentación interactiva queda disponible en `http://localhost:8000/docs`.

La app usa `http://127.0.0.1:8000` por defecto. Para apuntarla a otra dirección, crea `.env.local` en este proyecto:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:8000
```

Reemplaza la dirección por la IP de tu computadora en la red local (necesario para Expo Go en un teléfono). En el emulador Android suele usarse `http://10.0.2.2:8000`. Reinicia Expo después de cambiar la URL.

### Guardar ordenes de prueba en Supabase

Antes de probar el checkout, ejecuta `backend/migrations/003_normalizar_ordenes.sql` en el SQL Editor de Supabase. La migracion separa los articulos en `detalle_orden` y los datos del comprador en columnas. Copia los pedidos existentes antes de quitar las columnas JSON.

El backend guarda nombre, direccion, metodo de pago y total en `ordenes`, y cada articulo en una fila de `detalle_orden`. Configura la variable `contraseña` en el `.env` de la raiz; manten ese archivo privado. Instala o actualiza las dependencias con `py -m pip install -e .` y reinicia FastAPI.

Configura `EXPO_PUBLIC_API_URL` en `frontend/.env.local` para apuntar al backend FastAPI. El checkout es simulado: no cobra ni descuenta stock.
## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
