/**
 * Created by benyue.liu on 2016/11/7.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as uploadUtility from '../utilities/uploadUtility';
import {Card,Modal,Input,Icon,Button,message} from 'antd';
import uuid from 'node-uuid';
import SetDescriptionChartModal from './SetDescriptionChartModal';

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
        this.upLoadFile(f);
    }

    handleUploadImageClick(e){
        const f = e.target.files[0];
        const reg = /image\/.*/i;
        if(f && f.type && f.type.match(reg)){
            this.upLoadFile(f,'image');
        }
    }

    upLoadFile(file,type){
        if(!file){
            return;
        }
        const {setError,onSet,lang,repositories} = this.props;
        uploadUtility.uploadFile(repositories,file,(err,body) => {
            if(this.isMountedFlag){
                if(err){
                    message.success(lang.uploadFail);
                    setError(err);
                    return false;
                }
                message.success(lang.uploadSuccess);
                const obj = body.file;
                if(obj){
                    let fileObj = null;
                    if(type == 'image'){
                        fileObj = {
                            sectionType:'image',
                            imageData: `/download/files?id=${obj.id}&fileName=${encodeURIComponent(obj.title)}`,
                            title: file.name,
                            imageId: uuid.v1()
                        };
                    }else if(type != 'image'){
                        const size = uploadUtility.setFileSizeToString(obj.size);
                        fileObj = {
                            sectionType: 'file',
                            extName: obj.extName,
                            repositoryId: obj.repositoryId,
                            parentId: obj.parentId,
                            state: obj.state,
                            fileId: obj.id,
                            fileName: obj.title,
                            fileSize: size
                        };
                    }
                    if(onSet){
                        onSet(fileObj);
                    }
                }
            }
        });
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