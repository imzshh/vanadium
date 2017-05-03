/**
 * Created by benyue.liu on 2017/5/2.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import ControlChartControl from './controlChart/ControlChartControl';
import CIIChartControl from './ciiChart/CIIChartControl';
import CpOrPpChartControl from './cpOrPpChart/CpOrPpChartControl';
import DimensionChartControl from './dimensionChart/DimensionChartControl';
import HistogramChartControl from './histogramChart/HistogramChartControl';
import ImageControl from './image/ImageControl';
import LineControl from './line/LineControl';
import NodeControl from './node/NodeControl';
import ParetoChartControl from './paretoChart/ParetoChartControl';
import QualificationRateChartControl from './qualificationRateChart/QualificationRateChartControl';
import SixSigmaChartControl from './sixSigmaChart/SixSigmaChartControl';
import TendencyChartControl from './tendencyChart/TendencyChartControl';
import TextControl from './text/TextControl';

class ReportTemplateCanvasControl extends Component {

    render(){
        const {page,isPaging} = this.props;
        const pageItems = [];
        let componentList = page ? [].concat(page) : [];
        componentList.forEach(item => {
            const {type} = item || {};
            let ComponentType = null;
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
            pageItems.push(<ComponentType component={item} key={item.id}/>);
        });
        const className = isPaging ? "v-view-report-content-canvas v-paging-tag" : "v-view-report-content-canvas";
        return (
            <div className={className}>
                {pageItems}
            </div>
        )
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