/**
 * Created by benyue.liu on 2017/5/2.
 */
import React, {Component} from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import MastPageCanvasControl from './MastPageCanvasControl';
import componentIndex from './reportComponentsIndex';

class ReportTemplateCanvasControl extends Component {

    render(){
        const {pageComponents,isPaging,state,reportAttributes,selectedKey,pageAttributes,params,
            dataSource,pageSetting,isMoving,mastPages,selectedComponents,isZooming} = this.props;
        const pageItems = [];
        const {value} = pageAttributes && pageAttributes.master || {};
        let mastPageAttributes = {};
        let mastPageComponents = [];
        let isBindMastPage = false;
        mastPages && mastPages.forEach(mastPage => {
            if(value == mastPage.id){
                isBindMastPage = true;
                mastPageAttributes = mastPage.attributes;
                mastPageComponents = mastPage.components;
            }
        });
        pageComponents && pageComponents.forEach((item,index) => {
            const {type} = item || {};
            let ComponentType = componentIndex[type];
            let currentDataSource = null;
            let isMovingComponent = false;
            let isZoomComponent = false;
            let isZoomingComponent = false;
            let selected = false;
            switch (type){
                case 'dimensionAttribute':
                    currentDataSource = dataSource;
                    break;
                case 'dimensionChart':
                    currentDataSource = dataSource;
                    break;
                case 'FMOutOfToleranceDistributionChart':
                    currentDataSource = dataSource;
                    break;
                case 'measuredValueInfo':
                    currentDataSource = dataSource;
                    break;
                case 'partSizeQualificationRate':
                    currentDataSource = dataSource;
                    break;
                case 'tendencyChart':
                    currentDataSource = dataSource;
                    break;
                case 'text':
                    currentDataSource = dataSource;
                    break;
                case 'tidyDimensionChart':
                    currentDataSource = dataSource;
                    break;
            }
            if(!ComponentType){
                return null;
            }
            if((!state || state == "edit") && selectedKey === "_"+item.id){
                selected = true;
                isZoomComponent = true;
            }
            if((!state || state == "edit") && selectedComponents){
                selected = selectedComponents.find(component => component.id == item.id && component.index == index);
            }
            if(selected){
                isMovingComponent = isMoving;
                isZoomingComponent = isZooming;
            }
            pageItems.push(<ComponentType component={item} key={item.id} componentState={state} index={index} dataSource={currentDataSource} params={params}
                                          reportAttributes={reportAttributes} pageAttributes={pageAttributes} pageSetting={pageSetting} selected={selected}
                                          isMoving={isMovingComponent} isZoom={isZoomComponent} isZooming={isZoomingComponent}
                                          onTextChange={this.handleListenTextChange.bind(this)}
                                          onUpLoadImage={this.handleListenUpLoadImage.bind(this)}
                                          onMove={this.handleSureMoveComponent.bind(this)}
                                          onSelect={this.handleSureSelectComponent.bind(this)}
                                          onZoom={this.handleListenZoomComponent.bind(this)}
                                          onLoaded={this.handleListenComponentLoadingCount.bind(this)}/>);
        });
        let className = "v-canvas-normal";
        if (!state || state === "edit") {
            className += " v-canvas-with-dot-bg";
        }
        if(state == 'export'){
            className = "v-canvas-component-container";
        }
        if(isPaging){
            className += " v-paging-tag";
        }
        const componentData = {
            params,
            reportAttributes,
            pageAttributes,
            componentState:state,
            component:{
                attributes:pageAttributes
            }
        };
        const {borderWidth = 0,borderColor,borderType = 'solid',marginTop = 0,marginRight = 0,marginBottom = 0,marginLeft = 0} =
            objectUtility.integratedReportComponentData(componentData);
        const canvasStyle = {
            padding: `${marginTop}px ${marginRight}px ${marginBottom}px ${marginLeft}px`
        };
        let borderStyle = null;
        if(borderWidth && borderColor){
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`
            };
        }
        return (
            <div className={className} style={isBindMastPage ? null : canvasStyle}>
                {
                    isBindMastPage ?
                        <MastPageCanvasControl pageComponents={mastPageComponents} pageAttributes={mastPageAttributes} reportAttributes={reportAttributes}
                                                            state={state} params={params} dataSource={dataSource} pageSetting={pageSetting}/> :
                        <div className="v-report-chart" style={borderStyle}>

                        </div>
                }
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

    handleSureMoveComponent(e,item,index){
        const {onMove} = this.props;
        onMove && onMove(e,item,index);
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