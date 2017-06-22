/**
 * Created by benyue.liu on 2017/6/21.
 */
import React, {Component} from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import componentIndex from './reportComponentsIndex';

class MastPageCanvasControl extends Component {

    render(){
        const {pageComponents,state,reportAttributes,pageAttributes,params,dataSource,pageSetting} = this.props;
        const pageItems = [];
        pageComponents && pageComponents.forEach((item,index) => {
            const {type} = item || {};
            let ComponentType = componentIndex[type];
            let currentDataSource = null;
            switch (type){
                case 'dimensionAttribute':
                    currentDataSource = dataSource;
                    break;
                case 'dimensionChart':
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
            pageItems.push(<ComponentType component={item} key={item.id} componentState="export" index={index} dataSource={currentDataSource} params={params}
                                          reportAttributes={reportAttributes} pageAttributes={pageAttributes} pageSetting={pageSetting}
                                          onLoaded={this.handleListenComponentLoadingCount.bind(this)}/>);
        });
        const {borderWidth = 0,borderColor = [0,0,0],borderType = 'solid',marginHorizontal = 0,marginVertical = 0,marginTop = 0,marginRight = 0,marginBottom = 0,marginLeft = 0} =
            objectUtility.integratedReportComponentData({reportAttributes,componentState:state,params,component:{attributes:pageAttributes}});
        const borderColorRGB = `rgb(${borderColor[0]},${borderColor[1]},${borderColor[2]})`;
        const canvasStyle = {
            padding: `${marginTop || marginVertical}px ${marginRight || marginHorizontal}px ${marginBottom || marginVertical}px ${marginLeft || marginHorizontal}px`
        };
        return (
            <div className='v-master-canvas-container'  style={canvasStyle}>
                <div className="v-report-chart" style={{border: `${borderWidth}px ${borderType} ${borderColorRGB}`}}>

                </div>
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
}

export default reduxUtility.connectComponent({
    component: MastPageCanvasControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});