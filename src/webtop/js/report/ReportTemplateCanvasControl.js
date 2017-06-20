/**
 * Created by benyue.liu on 2017/5/2.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import ControlChartControl from './controlChart/ControlChartControl';
import CIIChartControl from './ciiChart/CIIChartControl';
import CpOrPpChartControl from './cpOrPpChart/CpOrPpChartControl';
import DimensionAttributeControl from './dimensionAttribute/DimensionAttributeControl';
import DimensionChartControl from './dimensionChart/DimensionChartControl';
import HistogramChartControl from './histogramChart/HistogramChartControl';
import ImageControl from './image/ImageControl';
import LineControl from './line/LineControl';
import MeasuredValueInfoControl from './measuredValueInfo/MeasuredValueInfoControl';
import NodeControl from './node/NodeControl';
import PaginationControl from './pagination/PaginationControl';
import ParetoChartControl from './paretoChart/ParetoChartControl';
import PartSizeQualificationRateControl from './partSizeQualificationRate/PartSizeQualificationRateControl';
import ProductQualityReportControl from './productQualityReport/ProductQualityReportControl';
import QualificationRateChartControl from './qualificationRateChart/QualificationRateChartControl';
import SixSigmaChartControl from './sixSigmaChart/SixSigmaChartControl';
import SkeletonChartControl from './skeletonChart/SkeletonChartControl';
import TendencyChartControl from './tendencyChart/TendencyChartControl';
import TextControl from './text/TextControl';
import TidyDimensionChartControl from './tidyDimensionChart/TidyDimensionChartControl';

class ReportTemplateCanvasControl extends Component {

    render(){
        const {pageComponents,isPaging,state,style,reportAttributes,selectedKey,pageAttributes,params,dataSource,pageSetting,isMovingState} = this.props;
        const pageItems = [];
        pageComponents && pageComponents.forEach((item,index) => {
            const {type} = item || {};
            let ComponentType = null;
            let currentDataSource = null;
            let isMovingComponent = false;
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
                case 'measuredValueInfo':
                    ComponentType = MeasuredValueInfoControl;
                    currentDataSource = dataSource;
                    break;
                case 'node':
                    ComponentType = NodeControl;
                    break;
                case 'pagination':
                    ComponentType = PaginationControl;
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
                case 'skeletonChart':
                    ComponentType = SkeletonChartControl;
                    break;
                case 'tendencyChart':
                    ComponentType = TendencyChartControl;
                    currentDataSource = dataSource;
                    break;
                case 'text':
                    ComponentType = TextControl;
                    currentDataSource = dataSource;
                    break;
                case 'tidyDimensionChart':
                    ComponentType = TidyDimensionChartControl;
                    currentDataSource = dataSource;
                    break;
            }
            if(!ComponentType){
                return null;
            }
            if((!state || state == "edit") && selectedKey === "_"+item.id){
                selected = true;
            }
            if(selected){
                isMovingComponent = isMovingState;
            }
            pageItems.push(<ComponentType component={item} key={item.id} componentState={state} index={index} dataSource={currentDataSource} params={params}
                                          reportAttributes={reportAttributes} pageAttributes={pageAttributes} pageSetting={pageSetting} selected={selected}
                                          isMovingState={isMovingComponent}
                                          onTextChange={this.handleListenTextChange.bind(this)}
                                          onUpLoadImage={this.handleListenUpLoadImage.bind(this)}
                                          onSet={this.handleSureSelectComponent.bind(this)}
                                          onZoom={this.handleListenZoomComponent.bind(this)}
                                          onLoaded={this.handleListenComponentLoadingCount.bind(this)}/>);
        });
        let className = "v-canvas-normal";
        if (!state || state === "edit") {
            className += " v-canvas-with-dot-bg";
        }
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
        const {pageComponents} = this.props;
        this.loadingComponentDataCount = 0;
        const componentCount = pageComponents ? pageComponents.length : 0;
        if(componentCount){
            this.loadingComponentDataCount = componentCount;
        }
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

    handleListenTextChange(component,index){
        const {selectedKey,onTextChange} = this.props;
        onTextChange && onTextChange(component,selectedKey,index);
    }

    handleListenUpLoadImage(imageData,index){
        const {selectedKey,onUpLoadImage} = this.props;
        onUpLoadImage && onUpLoadImage(imageData,selectedKey,index);
    }

    handleListenZoomComponent(e,type,style){
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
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