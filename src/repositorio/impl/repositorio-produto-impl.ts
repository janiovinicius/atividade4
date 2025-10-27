import DadosProduto from "../../util/dados-produto";
import IRepositorioProduto from "../repositorio-produto";
import Produto from "../../modelo/produto";
import * as path from 'path';
import * as fs from 'fs/promises';

export default class RepositorioProdutoImpl implements IRepositorioProduto{
    

    private listaProdutos:Array<Produto> = [];
    private writing = false;
    
    constructor(){
        //Carrega as informações contidas no arquivo json
        this.listaProdutos = DadosProduto.dados();
    }

    public listarTodos():Array<Produto>{
        return this.listaProdutos;
    }

    public buscarPorCodigo(codigo:number): Produto {
       
        let check = this.listaProdutos.find(
            produto => produto.codigo == codigo
        )
        if(check){
            return check
        }
        return new Produto(NaN,"Produto não encontrado","Não encontrado",NaN) 
    }

    public async modificarArquivo(lista:Array<Produto>): Promise<void> {

        while (this.writing) {
            await new Promise(resolve => setTimeout(resolve, 10)); // aguarda 10ms
        }

        this.writing = true;

        const filePath = path.join(__dirname,'../../dados', 'dados-produtos.json'); 
        const jsonString = JSON.stringify(lista, null, 2);

        try {
            await fs.writeFile(filePath, jsonString, {encoding: 'utf8', flag: 'w'});
        } catch (error) {
            console.error(`Erro ao escrever no arquivo ${filePath}:`, error);
        } finally{
            this.writing = false;
        }

    }
    public async salvar(produto:Produto): Promise<void>{

        let check = this.listaProdutos.find(
            p => 
                p.descricao == produto.descricao &&
                p.marca == produto.marca &&
                p.valor == produto.valor
        );
        if(!check){
            this.listaProdutos.push(produto);
            await this.modificarArquivo(this.listaProdutos);
        }else{
            console.log("Produto já adicionado!")
        }
    }

    public async atualizar(codigo:number, produto:Produto): Promise<void>{
        //Encontra o índice do registro que será removido
        let indice = this.listaProdutos.findIndex(
            produto => produto.codigo == codigo
        );

        //Atualiza o registro
        this.listaProdutos[indice] = produto;
        
        await this.modificarArquivo(this.listaProdutos);
    }

    public async excluir(codigo:number): Promise<void>{
        //Encontra o índice do registro que será removido
        let indice = this.listaProdutos.findIndex(
            produto => produto.codigo == codigo
        );

        //Remove o registo do array
        if (indice !== -1) {
        this.listaProdutos.splice(indice, 1);
        await this.modificarArquivo(this.listaProdutos);
        } else {
            console.log(`Produto com código ${codigo} não encontrado para exclusão.`);
        }
    }

    //Apenas para simular a chave incremental do banco de dados
    //Retorna o próximo valor do identificado para que não 
    //haja duplicidade de identificadores
    public obterProximoId(): number{
        
        if(this.listaProdutos.length == 0){
            return 1
        }else{
            //Obtém o último registro do array
            let ultimoRegistro = this.listaProdutos[
                this.listaProdutos.length - 1
            ];

            //Incrementa o identificador 
            //para ser usado um novo registro
            return ultimoRegistro.codigo + 1;
        }
    }
    
}