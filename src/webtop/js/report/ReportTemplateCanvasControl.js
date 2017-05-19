/**
 * Created by benyue.liu on 2017/5/2.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as objectUtility from '../utilities/objectUtility';
import TextAttributeControl from './textAttribute/TextAttributeControl';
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

    constructor(props){
        super(props);
        this.state = {
            pageDataSource: []
        };
    }

    render(){
        const {page,isPaging,state,style,reportAttributes,pageAttributes,params,dataSource} = this.props;
        const {pageDataSource} = this.state;
        const pageItems = [];
        let componentList = page ? [].concat(page) : [];
        componentList.forEach((item,index) => {
            const {type} = item || {};
            let ComponentType = null;
            let currentDataSource = null;
            switch (type){
                case 'attribute':
                    ComponentType = TextAttributeControl;
                    currentDataSource = state == 'export' ? pageDataSource : dataSource;
                    break;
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
                    break;
                case 'dimensionChart':
                    ComponentType = DimensionChartControl;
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
                    currentDataSource = state == 'export' ? pageDataSource : dataSource;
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
                    break;
            }
            if(!ComponentType){
                return null;
            }
            pageItems.push(<ComponentType component={item} key={item.id} componentState={state} index={index} dataSource={currentDataSource}
                                          reportAttributes={reportAttributes} pageAttributes={pageAttributes}
                                          params={params} onSet={this.handleSureSelectComponent.bind(this)}
                                          onDataChange={this.handleListenPageComponentParamsChange.bind(this)}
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

    shouldComponentUpdate(nextProps,nextState){
        const {reportAttributes,pageAttributes,page,params,dataSource} = nextProps;
        return !this.isEqualArrayOfObject(reportAttributes,this.props.reportAttributes) ||
            !this.isEqualArrayOfObject(pageAttributes,this.props.pageAttributes) ||
            !this.isEqualArrayOfObject(page,this.props.page) ||
            !this.isEqualArrayOfObject(dataSource,this.props.dataSource) ||
            !this.isEqualArrayOfObject(nextState.pageDataSource,this.state.pageDataSource) ||
            !objectUtility.isEqualObj(params,this.props.params);
    }

    isEqualArrayOfObject(array1,array2){
        let isEqual = true;
        if((!array1 && array2) || (array1 && !array2)){
            isEqual = false;
        }else if(array1 && array2){
            if(array1.length != array2.length){
                isEqual = false;
            }else{
                array1.forEach((item,index) => {
                    if(!objectUtility.isEqualObj(item,array2[index])){
                        isEqual = false;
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

    handleSureSelectComponent(item,index){
        const {onSelect} = this.props;
        onSelect && onSelect(item,index);
    }

    handleListenPageComponentParamsChange(dataSource){
        const {onDataChange,state} = this.props;
        if(state == 'export'){
            this.setState({
                pageDataSource: dataSource
            });
        }else{
            onDataChange && onDataChange(dataSource);
        }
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