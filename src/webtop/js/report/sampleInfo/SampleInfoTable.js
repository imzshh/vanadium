/**
 * Created by benyue.liu on 2017/5/24.
 */
import React, {Component} from 'react';
import DateTime from '../../utilities/DateTime';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as typeUtility from '../../utilities/typeUtility';
import * as uploadUtility from '../../utilities/uploadUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import LoadingControl from '../LoadingControl';
import {message} from 'antd';

class SampleInfoTable extends Component {

    constructor(props){
        super(props);
        this.state = {
            isLoading: false
        }
    }

    render() {
        const { lang, dataSource, params, config, selected, componentState, parts, plants, projects } = this.props;

        if(componentState == 'archived'){
            return null;
        }

        const { isLoading } = this.state;
        const { imageData, total, pageNum, client, operator } = params || {};
        const { borderColor, borderWidth, borderType } = config || {};
        const borderStyle = {
            border: `${borderWidth}px ${borderType} ${borderColor}`
        };

        if(isLoading){
            return <div className="v-relative-wrapper v-dimension-attribute-table" style={borderStyle}>
                <LoadingControl title=" " isLoading={isLoading}/>
            </div>
        }

        let partName = '',partNo = '',timeFrom = '',timeTo = '';
        let modelName = '';
        let plantName = '';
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
            const { dimensions, cycles } = dataSource;
            const cycleMap = this.getCycleMap(cycles);
            const { modelId, metrics } = dimensions && dimensions[0] || {};
            const partObj = this.getObjectOfParts();
            if(modelId){
                const { code, description } = partObj['part_'+modelId] || {};
                partName = description;
                partNo = code;

                const part = parts && parts.find(item => item.get('id') == modelId);
                if(part){
                    const projectId = part.get('projectId');
                    const project = projects && projectId && projects.find(item => item.get('id') == projectId);
                    modelName = project ? project.get('name') : '';

                    const plantId = part.get('plantId');
                    const plant = plants && plantId && plants.find(item => item.get('id') == plantId);
                    plantName = plant ? plant.get('name') : '';
                }
            }
            if(metrics){
                metrics.forEach((metric,index) => {
                    const { time } = metric;
                    const cycle = cycleMap[metric.cycleId];
                    const code = cycle && cycle.code;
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

        let tableContentClassName = 'v-dimension-attribute-table clearfix';
        if(selected && (!componentState || componentState == 'edit')){
            tableContentClassName = 'v-dimension-attribute-table v-cursor-move clearfix';
        }

        // return (
        //     <table className="v-sample-info-table v-relative-wrapper">
        //         <tbody>
        //             <tr>
        //                 <td rowSpan={3} className="v-column-first v-table-ul-column v-relative-wrapper">
        //                     {
        //                         imageData && typeUtility.isString(imageData)? <img ref="imageLogo" src={imageData} alt="No image selected" width={"100%"}
        //                                         height={'100%'}/> :
        //                         <div style={{width: "100%",height: "100%"}}>{lang.noSelectedImage}</div>
        //                     }
        //                 </td>
        //                 <td className="v-column-second v-table-ul-column v-relative-wrapper">
        //                     <div className="v-table-ul-row">
        //                         Model: {modelName}
        //                     </div>
        //                 </td>
        //                 <td className="v-column-third v-table-ul-column v-relative-wrapper">
        //                     <div className="v-table-ul-row">
        //                         Part No: {partNo}
        //                     </div>
        //                 </td>
        //                 <td className="v-column-fourth v-table-ul-column v-relative-wrapper">
        //                     <div className="v-table-ul-row">
        //                         Client: {client || '\<n/a\>'}
        //                     </div>
        //                 </td>
        //                 <td rowSpan={3} className="v-column-fifth v-table-ul-column v-relative-wrapper">
        //                     <ul className="v-dimension-info-list">
        //                         <li><div className="v-dimension-info-list-item">No.1: {sampleOne}</div></li>
        //                         <li><div className="v-dimension-info-list-item">No.2: {sampleTwo}</div></li>
        //                         <li><div className="v-dimension-info-list-item">No.3: {sampleThree}</div></li>
        //                         <li><div className="v-dimension-info-list-item">No.4: {sampleFour}</div></li>
        //                         <li><div className="v-dimension-info-list-item">No.5: {sampleFive}</div></li>
        //                         <li><div className="v-dimension-info-list-item">No.6: {sampleSix}</div></li>
        //                         <li><div className="v-dimension-info-list-item">No.7: {sampleSeven}</div></li>
        //                     </ul>
        //                 </td>
        //                 <td rowSpan={3} className="v-column-sixth v-table-ul-column v-relative-wrapper">
        //                     <ul className="v-dimension-info-list">
        //                         <li><div className="v-dimension-info-list-item">No.8: {sampleEight}</div></li>
        //                         <li><div className="v-dimension-info-list-item">No.9: {sampleNine}</div></li>
        //                         <li><div className="v-dimension-info-list-item">No.10: {sampleTen}</div></li>
        //                         <li><div className="v-dimension-info-list-item">No.11: {sampleEleven}</div></li>
        //                         <li><div className="v-dimension-info-list-item">No.12: {sampleTwelve}</div></li>
        //                         <li><div className="v-dimension-info-list-item">No.13: {sampleThirteen}</div></li>
        //                         <li><div className="v-dimension-info-list-item">No.14: {sampleFourteen}</div></li>
        //                     </ul>
        //                 </td>
        //             </tr>
        //             <tr>
        //                 <td className="v-relative-wrapper">
        //                     <div className="v-table-ul-row">
        //                         Plant: {plantName}
        //                     </div>
        //                 </td>
        //                 <td className="v-relative-wrapper">
        //                     <div className="v-table-ul-row">
        //                         Part name: {partName}
        //                     </div>
        //                 </td>
        //                 <td className="v-relative-wrapper">
        //                     <div className="v-table-ul-row">
        //                         Operator: {operator || '\<n/a\>'}
        //                     </div>
        //                 </td>
        //             </tr>
        //             <tr>
        //                 <td className="v-relative-wrapper">
        //                     <div className="v-table-ul-row">
        //                         From: {timeFrom}
        //                     </div>
        //                 </td>
        //                 <td className="v-relative-wrapper">
        //                     <div className="v-table-ul-row">
        //                         To: {timeTo}
        //                     </div>
        //                 </td>
        //                 <td className="v-relative-wrapper">
        //                     <div className="v-table-ul-row v-table-td-center">
        //                         Page: {pageNum} of {total}
        //                     </div>
        //                 </td>
        //             </tr>
        //         </tbody>
        //     </table>
        // )

        return (
            <div className="v-relative-wrapper">
                <ul className={tableContentClassName} style={borderStyle}>
                    <li className="v-column-first v-table-ul-column">
                        {
                            imageData && typeUtility.isString(imageData)? <img ref="imageLogo" src={imageData} alt="No image selected" width={"100%"}
                                                height={'100%'}/> :
                                <div style={{width: "100%",height: "100%"}}>{lang.noSelectedImage}</div>
                        }
                    </li>
                    <li className="v-column-second v-table-ul-column">
                        <ul className="v-relative-wrapper">
                            <li className="v-table-ul-row">
                                Model: {modelName}
                            </li>
                            <li className="v-table-ul-row">
                                Plant: {plantName}
                            </li>
                            <li className="v-table-ul-row">
                                Client: {client || '\<n/a\>'}
                            </li>
                        </ul>
                    </li>
                    <li className="v-column-third v-table-ul-column">
                        <ul className="v-relative-wrapper">
                            <li className="v-table-ul-row">
                                Part No: {partNo}
                            </li>
                            <li className="v-table-ul-row">
                                Part name: {partName}
                            </li>
                            <li className="v-table-ul-row">
                                Operator: {operator || '\<n/a\>'}
                            </li>
                        </ul>
                    </li>
                    <li className="v-column-fourth v-table-ul-column">
                        <ul className="v-relative-wrapper">
                            <li className="v-table-ul-row">
                                From: {timeFrom}
                            </li>
                            <li className="v-table-ul-row">
                                To: {timeTo}
                            </li>
                            <li className="v-table-ul-row v-table-td-center">
                                Page: {pageNum} of {total}
                            </li>
                        </ul>
                    </li>
                    <li className="v-column-fifth v-table-ul-column">
                        <ul className="v-dimension-info-list">
                            <li><div className="v-dimension-info-list-item">No.1: {sampleOne}</div></li>
                            <li><div className="v-dimension-info-list-item">No.2: {sampleTwo}</div></li>
                            <li><div className="v-dimension-info-list-item">No.3: {sampleThree}</div></li>
                            <li><div className="v-dimension-info-list-item">No.4: {sampleFour}</div></li>
                            <li><div className="v-dimension-info-list-item">No.5: {sampleFive}</div></li>
                            <li><div className="v-dimension-info-list-item">No.6: {sampleSix}</div></li>
                            <li><div className="v-dimension-info-list-item">No.7: {sampleSeven}</div></li>
                        </ul>
                    </li>
                    <li className="v-column-sixth v-table-ul-column">
                        <ul className="v-dimension-info-list">
                            <li><div className="v-dimension-info-list-item">No.8: {sampleEight}</div></li>
                            <li><div className="v-dimension-info-list-item">No.9: {sampleNine}</div></li>
                            <li><div className="v-dimension-info-list-item">No.10: {sampleTen}</div></li>
                            <li><div className="v-dimension-info-list-item">No.11: {sampleEleven}</div></li>
                            <li><div className="v-dimension-info-list-item">No.12: {sampleTwelve}</div></li>
                            <li><div className="v-dimension-info-list-item">No.13: {sampleThirteen}</div></li>
                            <li><div className="v-dimension-info-list-item">No.14: {sampleFourteen}</div></li>
                        </ul>
                    </li>
                </ul>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedImageFlag = true;
        const {repositories,componentState} = this.props;
        const {DataSourceName,imageData} = this.props.params || {};
        if(imageData && typeUtility.isNormalObject(imageData)){
            this.setState({
                loadingImage: true
            },() => {
                this.uploadImageRequest(imageData);
            });
        }
        this.setLoadDataTimeout();
        if(DataSourceName){
            this.initDataSourceSetting();
        }else{
            this.listenImageLoaded();
        }
    }

    componentWillReceiveProps(nextProps,nextState){
        const {params,dataStatus,componentState} = nextProps;
        const {DataSourceName} = params || {};
        if(componentState != 'archived' && DataSourceName && dataStatus != this.props.dataStatus){
            this.setState({
                isLoading: dataStatus == 100
            });
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {params,dataStatus} = this.props;
        const {DataSourceName} = params || {};
        if(DataSourceName){
            if(dataStatus != nextProps.dataStatus && dataStatus != 100){
                this.listenImageLoaded();
            }
        }
        const {imageData} = this.props.params || {};
        const nextImageData = nextProps.params.imageData;
        if(imageData != nextImageData){
            if(imageData && typeUtility.isNormalObject(imageData)){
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

    setLoadDataTimeout(){
        const { onLoaded, componentState } = this.props;
        if(componentState == "export" || componentState == "archived"){
            const timeout = rendererUtility.getRenderComponentTimeout();
            this.removeLoadDataTimeout();
            this.isRenderedComponent = false;
            this.loadDataTimeout = setTimeout(() => {
                this.isRenderedComponent = true;
                onLoaded && onLoaded();
            },timeout);
        }
    }

    removeLoadDataTimeout(){
        this.loadDataTimeout && clearTimeout(this.loadDataTimeout);
    }

    initDataSourceSetting(){
        const {dataStatus} = this.props;
        const {DataSourceName} = this.props.params || {};
        if(DataSourceName && dataStatus != null){
            if(dataStatus == 100){
                this.setState({
                    isLoading: true
                });
            }else{
                this.listenImageLoaded();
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

    getCycleMap(cycles){
        const cycleMap = {};
        cycles && cycles.forEach(cycle => {
            cycleMap[cycle.id] = cycle;
        });
        return cycleMap;
    }

    listenImageLoaded(){
        const {onLoaded,componentState} = this.props;
        if(componentState == "archived"){
            if(this.isRenderedComponent){
                return;
            }
            this.removeLoadDataTimeout();
            onLoaded && onLoaded();
            return;
        }
        if(componentState == "export"){
            const $image = this.refs.imageLogo;
            if(!$image){
                if(this.isRenderedComponent){
                    return;
                }
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
                return;
            }

            if($image.complete){
                if(this.isRenderedComponent){
                    return;
                }
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }else{
                $image.onload = (e) => {
                    if(this.isRenderedComponent){
                        return;
                    }
                    this.removeLoadDataTimeout();
                    onLoaded && onLoaded();
                };
                $image.onerror = (e) => {
                    if(this.isRenderedComponent){
                        return;
                    }
                    this.removeLoadDataTimeout();
                    onLoaded && onLoaded();
                }
            }
        }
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
    component: SampleInfoTable,
    stateProps: [
        'lang',
        'parts',
        'plants',
        'projects',
        'repositories'
    ],
    actionProps: [
        'setError',
        'listRepositories'
    ]
});