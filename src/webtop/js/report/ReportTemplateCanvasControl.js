/**
 * Created by benyue.liu on 2017/5/2.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as objectUtility from '../utilities/objectUtility';
import ControlChartControl from './controlChart/ControlChartControl';
import CIIChartControl from './ciiChart/CIIChartControl';
import CpOrPpChartControl from './cpOrPpChart/CpOrPpChartControl';
import DimensionAttributeControl from './dimensionAttribute/DimensionAttributeControl';
import DimensionChartControl from './dimensionChart/DimensionChartControl';
import HistogramChartControl from './histogramChart/HistogramChartControl';
import ImageControl from './image/ImageControl';
import LineControl from './line/LineControl';
import NodeControl from './node/NodeControl';
import ParetoChartControl from './paretoChart/ParetoChartControl';
import PartSizeQualificationRateControl from './partSizeQualificationRate/PartSizeQualificationRateControl';
import ProductQualityReportControl from './productQualityReport/ProductQualityReportControl';
import QualificationRateChartControl from './qualificationRateChart/QualificationRateChartControl';
import SixSigmaChartControl from './sixSigmaChart/SixSigmaChartControl';
import TendencyChartControl from './tendencyChart/TendencyChartControl';
import TextControl from './text/TextControl';

class ReportTemplateCanvasControl extends Component {

    render(){
        const {page,isPaging,state,style,reportAttributes,componentId,pageAttributes,params,dataSource,pageSetting} = this.props;
        const pageItems = [];
        page && Object.keys(page).forEach((key,index) => {
            const item = page[key];
            const {type} = item || {};
            let ComponentType = null;
            let currentDataSource = null;
            let selected = false;
            switch (type){
                case 'controlChart':
                    ComponentType = ControlChartControl;
                    break;
                case 'ciiChart':
                    ComponentType = CIIChartControl;
                    break;
                case 'cpOrPpChart':
                    ComponentType = CpOrPpChartControl;
                    break;
                case 'dimensionAttribute':
                    ComponentType = DimensionAttributeControl;
                    currentDataSource = dataSource;
                    break;
                case 'dimensionChart':
                    ComponentType = DimensionChartControl;
                    currentDataSource = dataSource;
                    break;
                case 'histogramChart':
                    ComponentType = HistogramChartControl;
                    break;
                case 'image':
                    ComponentType = ImageControl;
                    break;
                case 'line':
                    ComponentType = LineControl;
                    break;
                case 'node':
                    ComponentType = NodeControl;
                    break;
                case 'paretoChart':
                    ComponentType = ParetoChartControl;
                    break;
                case 'partSizeQualificationRate':
                    ComponentType = PartSizeQualificationRateControl;
                    currentDataSource = dataSource;
                    break;
                case 'productQualityReport':
                    ComponentType = ProductQualityReportControl;
                    break;
                case 'qualificationRateChart':
                    ComponentType = QualificationRateChartControl;
                    break;
                case 'sixSigmaChart':
                    ComponentType = SixSigmaChartControl;
                    break;
                case 'tendencyChart':
                    ComponentType = TendencyChartControl;
                    break;
                case 'text':
                    ComponentType = TextControl;
                    currentDataSource = dataSource;
                    break;
            }
            if(!ComponentType){
                return null;
            }
            if((!state || state == "edit") && componentId === item.id){
                selected = true;
            }
            pageItems.push(<ComponentType component={item} key={item.id} componentState={state} index={index} dataSource={currentDataSource} params={params}
                                          reportAttributes={reportAttributes} pageAttributes={pageAttributes} pageSetting={pageSetting} selected={selected}
                                          onTextChange={this.handleListenTextChange.bind(this)}
                                          onSet={this.handleSureSelectComponent.bind(this)}
                                          onLoaded={this.handleListenComponentLoadingCount.bind(this)}/>);
        });
        let className = "v-canvas-normal";
        if(state == 'export' && isPaging){
            className = "v-canvas-component-container v-paging-tag";
        }
        return (
            <div className={className} style={style}>
                {pageItems}
            </div>
        )
    }

    componentWillMount(){
        const {page} = this.props;
        this.loadingComponentDataCount = 0;
        if(page && page.length){
            this.loadingComponentDataCount = page.length;
        }
    }

    // shouldComponentUpdate(nextProps,nextState){
    //     const {reportAttributes,pageAttributes,page,params,dataSource} = nextProps;
    //     return !this.isEqualArrayOfObject(reportAttributes,this.props.reportAttributes) ||
    //         !this.isEqualArrayOfObject(pageAttributes,this.props.pageAttributes) ||
    //         !this.isEqualArrayOfObject(page,this.props.page) ||
    //         dataSource != this.props.dataSource ||
    //         !objectUtility.isEqualObj(params,this.props.params);
    // }

    isEqualArrayOfObject(array1,array2){
        let isEqual = true;
        if((!array1 && array2) || (array1 && !array2)){
            isEqual = false;
        }else if(array1 && array2){
            if(array1.length != array2.length){
                isEqual = false;
            }else{
                array1.forEach((item,index) => {
                    if(objectUtility.getDataType(item) == 'object' && objectUtility.getDataType(item) == objectUtility.getDataType(array2[index])){
                        if(!objectUtility.isEqualObj(item,array2[index])){
                            isEqual = false;
                        }
                    }else if(objectUtility.getDataType(item) == 'array' && objectUtility.getDataType(item) == objectUtility.getDataType(array2[index])){
                        isEqual = this.isEqualArrayOfObject(item,array2[index]);
                    }else{
                        isEqual = item == array2[index];
                    }
                });
            }
        }
        return isEqual;
    }

    handleListenComponentLoadingCount(){
        this.loadingComponentDataCount = this.loadingComponentDataCount - 1;
        if(!this.loadingComponentDataCount){
            const {onLoaded} = this.props;
            onLoaded && onLoaded();
        }
    }

    handleSureSelectComponent(e,item,index){
        const {onSelect} = this.props;
        onSelect && onSelect(e,item,index);
    }

    handleListenTextChange(){

    }
}

export default reduxUtility.connectComponent({
    component: ReportTemplateCanvasControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});