/**
 * Created by benyue.liu on 2016/11/7.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Card,Modal,Input,Icon,Button,message} from 'antd';
import uuid from 'node-uuid';
import SetDescriptionChartModal from './SetDescriptionChartModal';
import * as uploadApi from '../apis/uploadApi';

class AddDescriptionMessageBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            setChartModalVisible: false
        }
    }

    render() {
        const {setChartModalVisible} = this.state;
        const imgInputStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            zIndex: 10,
            width: '40px',
            height: '46px',
            opacity: 0
        };
        return (
            <ul className="v-description-edit-btn-ul">
                <li onClick={this.handleShowChartModalClick.bind(this)}>
                    <Icon type="area-chart"/>
                    <SetDescriptionChartModal isEdit={true} visible={setChartModalVisible}
                                              onChange={this.handleGetChartSetData.bind(this)}
                                              onShowModal={this.handleShowOrHideChartModal.bind(this)}/>
                </li>
                <li>
                    <Icon type="file"/>
                    <input type="file" style={imgInputStyle} onChange={this.handleUploadFileClick.bind(this)}/>
                </li>
                <li>
                    <Icon type="picture"/>
                    <input type="file" style={imgInputStyle} onChange={this.handleUploadImageClick.bind(this)}/>
                </li>
                <li onClick={this.handleAddTextDescriptionClick.bind(this)}>
                    <Icon type="file-text"/>
                </li>
            </ul>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.getRepositoriesList();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleShowChartModalClick(){
        this.setState({
            setChartModalVisible: true
        })
    }

    handleShowOrHideChartModal(visible){
        this.setState({
            setChartModalVisible: visible
        });
    }

    handleAddTextDescriptionClick(){
        const {onSet} = this.props;
        const textObj = {
            sectionType: 'text',
            content: ''
        };
        if(onSet){
            onSet(textObj);
        }
    }

    handleGetChartSetData(data){
        const {onSet} = this.props;
        const chartObj = {
            sectionType: 'chart' ,
            chartId: data.chartId || uuid.v1(),
            chartData: data.chartData,
            chartSet: data.chartSet,
            title: data.title,
            temporaryTitle: data.temporaryTitle,
            modelId: data.modelId,
            chartType: data.chartType
        };
        if(onSet){
            onSet(chartObj);
        }
    }

    handleUploadFileClick(e){
        const f = e.target.files[0];
        if(!f){
            const {lang} = this.props;
            message.error(lang.noSelectedUpLoadFile);
            return;
        }
        this.upLoadFile(e.target);
    }

    handleUploadImageClick(e){
        const {onSet} = this.props;
        let f = e.target.files[0];
        let reader = new FileReader();
        let reg = /image\/.*/i;
        if(f && f.type && f.type.match(reg)){
            reader.onload = (function(file) {
                return function(e) {
                    let result = this.result;
                    let data = result.substring(result.indexOf('base64,') + 7);
                    if(onSet){
                        onSet({
                            sectionType:'image',
                            imageData: data,
                            title: f.name,
                            imageId: uuid.v1()
                        });
                    }
                };
            })(f);
            reader.readAsDataURL(f);
        }
    }

    upLoadFile(target){
        if(!target.files[0]){
            return;
        }
        const file = target.files[0];
        const {setError,onSet,lang,repositories} = this.props;
        if(!repositories || !repositories.length){
            message.error(lang.noTopLevelDirectory);
            return;
        }
        const options = {
            file: file,
            fileName: uuid.v1() + '_' + file.name,
            title: file.name,
            parentId: repositories[0].id
        };
        uploadApi.uploadFile(options).then(({request,body}) => {
            if(this.isMountedFlag){
                message.success(lang.uploadSuccess);
                const obj = body.file;
                if(obj){
                    const size = this.setFileSizeToString(obj.size);
                    const fileObj = {
                        sectionType: 'file',
                        extName: obj.extName,
                        repositoryId: obj.repositoryId,
                        parentId: obj.parentId,
                        state: obj.state,
                        fileId: obj.id,
                        fileName: obj.title,
                        fileSize: size
                    };
                    if(onSet){
                        onSet(fileObj);
                    }
                }
            }
        }).catch(err => {
            if(this.isMountedFlag){
                message.success(lang.uploadFail);
                setError(err);
            }
        });
    }

    setFileSizeToString(fileSize){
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

    getRepositoriesList(){
        const {repositories,listRepositories} = this.props;
        if(!repositories){
            listRepositories();
        }
    }
}

export default reduxUtility.connectComponent({
    component: AddDescriptionMessageBox,
    stateProps: [
        'lang',
        'repositories'
    ],
    actionProps: [
        'setError',
        'listRepositories'
    ]
});