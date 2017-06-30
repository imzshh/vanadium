/**
 * Created by benyue.liu on 2017/5/24.
 */
import React, {Component} from 'react';
import DateTime from '../../utilities/DateTime';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as typeUtility from '../../utilities/typeUtility';
import * as uploadUtility from '../../utilities/uploadUtility';
import LoadingControl from '../LoadingControl';
import {message} from 'antd';

class DimensionAttributeTable extends Component {

    constructor(props){
        super(props);
        this.state = {
            isLoading: false
        }
    }

    render() {
        const {dataSource,params,config,selected,componentState} = this.props;
        const {isLoading} = this.state;
        const {imageData,modelName,plantName,total,pageNum} = params || {};
        const {borderColor,borderWidth,borderType} = config || {};
        const borderStyle = {
            border: `${borderWidth}px ${borderType} ${borderColor}`
        };
        let partName = '',partNo = '',timeFrom = '',timeTo = '';
        let sampleOne = '';
        let sampleTwo = '';
        let sampleThree = '';
        let sampleFour = '';
        let sampleFive = '';
        let sampleSix = '';
        let sampleSeven = '';
        let sampleEight = '';
        let sampleNine = '';
        let sampleTen = '';
        let sampleEleven = '';
        let sampleTwelve = '';
        let sampleThirteen = '';
        let sampleFourteen = '';
        if(dataSource){
            const {dimensions} = dataSource;
            const {modelId,metrics} = dimensions[0] || {};
            const partObj = this.getObjectOfParts();
            if(modelId){
                const {code,description} = partObj['part_'+modelId] || {};
                partName = description;
                partNo = code;
            }
            if(metrics){
                metrics.forEach((metric,index) => {
                    const {time,code} = metric;
                    const dateTime = time ? DateTime.parse(time).toString() : time;
                    if(index == 0){
                        timeFrom = dateTime;
                    }else if(index == metrics.length - 1){
                        timeTo = dateTime;
                    }
                    switch (index){
                        case 0:
                            sampleOne = code;
                            break;
                        case 1:
                            sampleTwo = code;
                            break;
                        case 2:
                            sampleThree = code;
                            break;
                        case 3:
                            sampleFour = code;
                            break;
                        case 4:
                            sampleFive = code;
                            break;
                        case 5:
                            sampleSix = code;
                            break;
                        case 6:
                            sampleSeven = code;
                            break;
                        case 7:
                            sampleEight = code;
                            break;
                        case 8:
                            sampleNine = code;
                            break;
                        case 9:
                            sampleTen = code;
                            break;
                        case 10:
                            sampleEleven = code;
                            break;
                        case 11:
                            sampleTwelve = code;
                            break;
                        case 12:
                            sampleThirteen = code;
                            break;
                        case 13:
                            sampleFourteen = code;
                            break;
                    }
                });
            }
        }
        const tableClassName = isLoading ? 'v-hide-div' : '';
        let tableContentClassName = 'v-dimension-attribute-table';
        if(selected && (!componentState || componentState == 'edit')){
            tableContentClassName = 'v-dimension-attribute-table v-cursor-move v-primary-border';
        }
        return (
            <div className="v-relative-wrapper">
                {
                    componentState == 'export' ? '' : <LoadingControl title=" " isLoading={isLoading}/>
                }
                <div className={tableClassName}>
                    <ul className={tableContentClassName} style={borderStyle}>
                        <li className="v-column-first v-table-ul-column">
                            {
                                imageData && typeUtility.isString(imageData)? <img src={imageData} alt="No image selected" width={"100%"}
                                                 height={58}/> :
                                    <div style={{width: "100%",height: 58}}>No image selected</div>
                            }
                        </li>
                        <li className="v-column-second v-table-ul-column">
                            <ul className="v-relative-wrapper">
                                <li className="v-table-ul-row">
                                    <span>Model: {modelName}</span>
                                </li>
                                <li className="v-table-ul-row">
                                    <span>Plant: {plantName}</span>
                                </li>
                                <li className="v-table-ul-row">
                                    <span>Client: {'\<n/a\>'}</span>
                                </li>
                            </ul>
                        </li>
                        <li className="v-column-third v-table-ul-column">
                            <ul className="v-relative-wrapper">
                                <li className="v-table-ul-row">
                                    <span>Part No: {partNo}</span>
                                </li>
                                <li className="v-table-ul-row">
                                    <span>Part name: {partName}</span>
                                </li>
                                <li className="v-table-ul-row">
                                    <span>Operator: {'\<n/a\>'}</span>
                                </li>
                            </ul>
                        </li>
                        <li className="v-column-fourth v-table-ul-column">
                            <ul className="v-relative-wrapper">
                                <li className="v-table-ul-row">
                                    <span>From: {timeFrom}</span>
                                </li>
                                <li className="v-table-ul-row">
                                    <span>To: {timeTo}</span>
                                </li>
                                <li className="v-table-ul-row v-table-td-center">
                                    <span>Page: {pageNum} of {total}</span>
                                </li>
                            </ul>
                        </li>
                        <li className="v-column-fifth v-table-ul-column">
                            <ul className="v-dimension-info-list">
                                <li>No.1:{sampleOne}</li>
                                <li>No.2:{sampleTwo}</li>
                                <li>No.3:{sampleThree}</li>
                                <li>No.4:{sampleFour}</li>
                                <li>No.5:{sampleFive}</li>
                                <li>No.6:{sampleSix}</li>
                                <li>No.7:{sampleSeven}</li>
                            </ul>
                        </li>
                        <li className="v-column-sixth v-table-ul-column">
                            <ul className="v-dimension-info-list">
                                <li>No.8:{sampleEight}</li>
                                <li>No.9:{sampleNine}</li>
                                <li>No.10:{sampleTen}</li>
                                <li>No.11:{sampleEleven}</li>
                                <li>No.12:{sampleTwelve}</li>
                                <li>No.13:{sampleThirteen}</li>
                                <li>No.14:{sampleFourteen}</li>
                            </ul>
                        </li>
                    </ul>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedImageFlag = true;
        const {repositories,listRepositories,componentState,onLoaded} = this.props;
        const {DataSourceName,imageData} = this.props.params || {};
        if(!repositories){
            listRepositories();
        }
        if(imageData && typeUtility.isObject(imageData)){
            this.setState({
                loadingImage: true
            },() => {
                this.uploadImageRequest(imageData);
            });
        }
        if(DataSourceName){
            this.initDataSourceSetting();
        }else{
            if(componentState == "export"){
                onLoaded && onLoaded();
            }
        }
    }

    componentWillReceiveProps(nextProps,nextState){
        const {params,dataStatus} = nextProps;
        const {DataSourceName} = params || {};
        if(DataSourceName && dataStatus != this.props.dataStatus && dataStatus != 100){
            this.setState({
                isLoading: false
            });
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {params,componentState,dataStatus,onLoaded} = this.props;
        const {DataSourceName} = params || {};
        if(DataSourceName){
            if(dataStatus != nextProps.dataStatus && dataStatus != 100 && componentState == 'export'){
                onLoaded && onLoaded();
            }
        }
        const {imageData} = this.props.params || {};
        const nextImageData = nextProps.params.imageData;
        if(imageData != nextImageData){
            if(imageData && typeUtility.isObject(imageData)){
                this.setState({
                    loadingImage: true
                },() => {
                    this.uploadImageRequest(imageData);
                });
            }
        }
    }

    componentWillUnmount(){
        this.isMountedImageFlag = false;
    }

    initDataSourceSetting(){
        const {componentState,onLoaded,dataStatus} = this.props;
        const {DataSourceName} = this.props.params || {};
        if(DataSourceName && dataStatus != null){
            if(dataStatus == 100){
                this.setState({
                    isLoading: true
                });
            }else{
                if(componentState == "export"){
                    onLoaded && onLoaded();
                }
            }
        }
    }

    getObjectOfParts(){
        const {parts} = this.props;
        const partObj = {};
        parts && parts.forEach(part => {
            partObj['part_'+part.get('id')] = {
                code: part.get('code'),
                description: part.get('description')
            };
        });
        return partObj;
    }

    uploadImageRequest(file){
        const {setError,repositories,lang,onUpLoadImage} = this.props;
        uploadUtility.uploadImage(file,repositories,(err,data) => {
            if(this.isMountedImageFlag){
                if(err){
                    if(err == 'not a picture'){
                        this.setState({
                            loadingImage: false
                        },() => {
                            onUpLoadImage && onUpLoadImage();
                            message.error(lang.pleaseSelectImage);
                        });
                    }else{
                        setError && setError(err);
                    }
                    return false;
                }
                this.setState({
                    loadingImage: false
                },() => {
                    onUpLoadImage && onUpLoadImage(data);
                });
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: DimensionAttributeTable,
    stateProps: [
        'lang',
        'parts',
        'repositories'
    ],
    actionProps: [
        'setError',
        'listRepositories'
    ]
});