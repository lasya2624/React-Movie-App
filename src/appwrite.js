import {Client, Query,Databases, ID} from 'appwrite'

const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;

const client = new Client()
    .setEndpoint('https://cloud.appwrite.io/v1')
    .setProject(PROJECT_ID);
const database = new Databases(client);


export const UpdateSearchDate = async (search, movie) =>{
// console.log(PROJECT_ID, DATABASE_ID, COLLECTION_ID);
//     1. use apppwrite to check if movie is in databse
    try{
        const results = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
            Query.equal('search', search),
        ]);
        // 2. if it does update the count
        if(results.documents.length > 0){
            const doc = results.documents[0];
            await database.updateDocument(DATABASE_ID,COLLECTION_ID,doc.$id, {count : doc.count+1,
            })
        }
        // 3.if it doesn't create a new document with search term and count as 1
        else{
            await database.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), {
                count:1,
                 search,
                    movie_id: movie.id,
                 poster_url: `http://image/tmdb.org/t/p/w500${movie.poster_path}`,
            })
        }
    }catch(error){
        console.log(error);
    }
}
export const getTrendingMovies = async () => {
    try {
        const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
            Query.limit(5),
            Query.orderDesc("count")
        ])

        return result.documents;
    } catch (error) {
        console.log(error);
    }
}