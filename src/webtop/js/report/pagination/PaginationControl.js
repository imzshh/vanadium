/**
 * Created by benyue.liu on 2017/6/15.
 */
import React, {Component} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';

class PaginationControl extends Component {

    render() {
        const {selected,pageSetting,componentState,lang} = this.props;
        const {top,left,width=50,fontSize,paginationType,horizontalAlignment} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width};
        const {pageNum = 1,total = 1} = pageSetting || {};
        let paginationContent = pageNum;
        switch (paginationType){
            case 'normal':
                paginationContent = pageNum;
                break;
            case 'normalFull':
                paginationContent = `${pageNum}/${total}`;
                break;
            case 'pageNumShort':
                paginationContent = lang.pageNumShort(pageNum);
                break;
            case 'pageNumFull':
                paginationContent = lang.pageNumFull(pageNum,total);
                break;
        }
        const textStyle = {
            textAlign: horizontalAlignment || 'left',
            fontSize: fontSize || 12
        };
        let zoomClassName = 'v-hide-div';
        let paginationClassName = !componentState || componentState == 'edit' ? 'v-dashed-border v-cursor-move' : '';
        if(selected){
            zoomClassName = '';
            paginationClassName = 'v-primary-border';
        }

        return <div style={defaultStyle} className={paginationClassName}
                    onMouseDown={this.handleMovePagination.bind(this)} onClick={this.handleSelectPagination.bind(this)}>
            <div className="v-pagination-wrapper" style={textStyle}>
                {paginationContent}
            </div>
            <div className={zoomClassName}>
                <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPaginationComponent(e,'w',defaultStyle)}></div>
                <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPaginationComponent(e,'e',defaultStyle)}></div>
            </div>
        </div>
    }

    componentDidMount(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleMovePagination(e){
        e = e || window.event;
        const {onMove,component,index} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectPagination(e){
        e = e || window.event;
        const {onSelect,component,index} = this.props;
        onSelect && onSelect(e,component,index);
    }

    handleZoomPaginationComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}

export default reduxUtility.connectComponent({
    component: PaginationControl,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError'
    ]
});