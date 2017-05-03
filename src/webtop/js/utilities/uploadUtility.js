/**
 * Created by benyue.liu on 2017/5/3.
 */
import * as uploadApi from '../apis/uploadApi';
import uuid from 'node-uuid';

export function setFileSizeToString(fileSize){
    let size = '';
    if(fileSize){
        if(typeof fileSize === 'string'){
            fileSize = parseInt(fileSize,10);
        }
        const kMaxValue = 1024*1024,mMaxValue = 1024*1024*1024;
        if( 1024 >= fileSize && fileSize > 0 ){
            size = fileSize + 'B';
        }else if(1024 < fileSize &&  fileSize <= kMaxValue){
            size = Math.ceil( fileSize/1024 ) + 'K';
        }else if(mMaxValue >= fileSize && fileSize > kMaxValue){
            size = Math.ceil( fileSize/kMaxValue ) + 'M';
        }else if(fileSize > mMaxValue){
            size = Math.ceil( fileSize/mMaxValue ) + 'G';
        }
    }
    return size;
}

export function uploadFile(repositories,file,callback) {
    let parentId = null;
    repositories && repositories.forEach(item => {
        if(item.code == 'attachments'){
            parentId = item.id;
        }
    });
    if(!file || !parentId){
        return false;
    }
    const options = {
        file: file,
        fileName: uuid.v1() + '_' + file.name,
        title: file.name,
        parentId: parentId
    };
    uploadApi.uploadFile(options).then(({request,body}) => {
        callback && callback(null,body);
    }).catch(err => {
        callback && callback(err);
    });
}